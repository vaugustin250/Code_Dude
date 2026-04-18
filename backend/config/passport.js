const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const crypto = require('crypto');
const User = require('../models/User');

const buildUsername = async (base) => {
  let username = base.toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!username) username = `user${Date.now()}`;

  let suffix = 0;
  let candidate = username;
  while (await User.findOne({ username: candidate })) {
    suffix += 1;
    candidate = `${username}${suffix}`;
  }
  return candidate;
};

const getRandomPassword = () => crypto.randomBytes(32).toString('hex');

const configurePassport = (passport) => {
  const oauthCallbackBase = process.env.OAUTH_CALLBACK_URL || 'http://localhost:5000/api/auth';

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: `${oauthCallbackBase}/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value?.toLowerCase();
            const avatar = profile.photos?.[0]?.value;

            let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });
            if (!user) {
              const username = await buildUsername(profile.displayName || email || profile.id);
              user = new User({
                username,
                name: profile.displayName || username,
                email: email || `${profile.id}@google-oauth.local`,
                password: getRandomPassword(),
                authProvider: 'google',
                googleId: profile.id,
                avatar: avatar || undefined,
              });
              await user.save();
            } else if (!user.googleId) {
              user.googleId = profile.id;
              user.authProvider = user.authProvider || 'google';
              if (avatar && !user.avatar) user.avatar = avatar;
              await user.save();
            }

            return done(null, user);
          } catch (error) {
            return done(error, null);
          }
        }
      )
    );
  }

  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: `${oauthCallbackBase}/github/callback`,
          scope: ['user:email'],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value?.toLowerCase();
            const avatar = profile.photos?.[0]?.value;

            let user = await User.findOne({ $or: [{ githubId: profile.id }, { email }] });
            if (!user) {
              const username = await buildUsername(profile.username || profile.displayName || email || profile.id);
              user = new User({
                username,
                name: profile.displayName || username,
                email: email || `${profile.id}@github-oauth.local`,
                password: getRandomPassword(),
                authProvider: 'github',
                githubId: profile.id,
                avatar: avatar || undefined,
              });
              await user.save();
            } else if (!user.githubId) {
              user.githubId = profile.id;
              user.authProvider = user.authProvider || 'github';
              if (avatar && !user.avatar) user.avatar = avatar;
              await user.save();
            }

            return done(null, user);
          } catch (error) {
            return done(error, null);
          }
        }
      )
    );
  }
};

module.exports = {
  configurePassport,
};
