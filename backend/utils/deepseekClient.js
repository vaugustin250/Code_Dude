const axios = require('axios');

class DeepSeekClient {
  constructor() {
    // Using Groq free inference API - completely free, no payment
    this.apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
    this.apiKey = process.env.GROQ_API_KEY;
    this.model = 'llama-3.1-8b-instant'; // Free model on Groq
  }

  async chat(userMessage, conversationHistory = [], projectContext = {}, options = {}) {
    try {
      if (!this.apiKey) {
        throw new Error('GROQ_API_KEY is not configured.');
      }

      // Build system message with project context
      let systemMessage = options.systemPrompt || `You are CodeBuddy AI — a coding mentor. 
You must give clear, educational, beginner-friendly explanations. 
You generate code in the requested language. 
You help debug errors, fix code, and guide student projects.
Keep responses concise but helpful.`;

      // Add project context with actual file contents
      if (!options.systemPrompt && (projectContext.projectName || projectContext.fileContents)) {
        systemMessage += `\n\n📋 PROJECT CONTEXT:
Project: ${projectContext.projectName || 'Unknown'}
Language: ${projectContext.language || 'General'}

📁 Project Files (${projectContext.fileCount || 0} file(s)):
${projectContext.fileContents || 'No files uploaded'}

You have access to the actual file contents above. 
- Reference specific files when helping the user
- Analyze code patterns and suggest improvements
- Point out issues in the actual code
- Provide solutions based on the current project structure`;
      }

  if (options.citations) {
    systemMessage += `\n\nWhen referencing project code, cite the file and line numbers using the format [file:line].`;
  }

      const messages = [
        {
          role: 'system',
          content: systemMessage,
        },
        ...conversationHistory,
        {
          role: 'user',
          content: userMessage,
        },
      ];

      console.log('Calling Groq API (completely free)...');
      console.log('Model:', this.model);

      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages: messages,
          temperature: options.temperature ?? 0.7,
          max_tokens: options.maxTokens ?? 2048,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      console.log('✅ AI response received:', aiResponse.substring(0, 80) + '...');
      return aiResponse;
    } catch (error) {
      console.error('Groq API error:', error.response?.data || error.message);
      console.error('Error status:', error.response?.status);
      throw new Error('Failed to get AI response: ' + (error.response?.data?.error?.message || error.message));
    }
  }
}

module.exports = new DeepSeekClient();
