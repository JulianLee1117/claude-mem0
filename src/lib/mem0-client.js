const MemoryClient = require('mem0ai').default;
const { validateApiKeyFormat, validateUserId } = require('./validate.js');
const { simulateProfile } = require('./profile-simulator.js');

const DEFAULT_USER_ID = 'claudecode_default';

class Mem0Client {
  constructor(apiKey, userId) {
    if (!apiKey) throw new Error('MEM0_API_KEY is required');

    const keyCheck = validateApiKeyFormat(apiKey);
    if (!keyCheck.valid) {
      throw new Error(`Invalid API key: ${keyCheck.reason}`);
    }

    const uid = userId || DEFAULT_USER_ID;
    const uidCheck = validateUserId(uid);
    if (!uidCheck.valid) {
      console.warn(`User ID warning: ${uidCheck.reason}`);
    }

    this.client = new MemoryClient({ apiKey });
    this.userId = uid;
  }

  async addMemory(content, userId, metadata = {}, customId = null) {
    const uid = userId || this.userId;
    const messages = [{ role: 'user', content }];

    const options = {
      user_id: uid,
      metadata: { mem0_source: 'claude-code-plugin', ...metadata },
    };

    if (customId) {
      options.metadata.custom_id = customId;
    }

    const result = await this.client.add(messages, options);

    return {
      id: result.results?.[0]?.id || result.id,
      status: result.results?.length > 0 ? 'success' : 'processed',
      userId: uid,
    };
  }

  async search(query, userId, options = {}) {
    const uid = userId || this.userId;
    const result = await this.client.search(query, {
      user_id: uid,
      limit: options.limit || 10,
    });

    const memories = result.results || result || [];
    return {
      results: memories.map((r) => ({
        id: r.id,
        memory: r.memory || r.content || '',
        similarity: r.score || r.similarity,
        metadata: r.metadata || {},
      })),
      total: memories.length,
    };
  }

  async getProfile(userId, query) {
    const uid = userId || this.userId;
    return simulateProfile(this.client, uid, query);
  }

  async listMemories(userId, limit = 20) {
    const uid = userId || this.userId;
    const result = await this.client.getAll({
      user_id: uid,
      limit,
    });

    const memories = result.results || result || [];
    return { memories };
  }

  async deleteMemory(memoryId) {
    return this.client.delete(memoryId);
  }
}

module.exports = { Mem0Client };
