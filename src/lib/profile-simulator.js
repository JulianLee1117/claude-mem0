/**
 * Simulates a profile system using Mem0's getAll() and search()
 *
 * Profile structure:
 * - static: Facts/preferences that don't change often (marked with is_static metadata)
 * - dynamic: Recent session turns and context (type: session_turn or recent items)
 * - searchResults: Query-relevant memories when a query is provided
 */

const MAX_STATIC_ITEMS = 50;
const MAX_DYNAMIC_ITEMS = 10;
const MAX_SEARCH_RESULTS = 10;

async function simulateProfile(client, userId, query) {
  try {
    // Fetch all memories for this user
    const allResult = await client.getAll({ user_id: userId, limit: 100 });
    const allMemories = allResult.results || allResult || [];

    // Separate static and dynamic memories
    const staticFacts = allMemories
      .filter((m) => m.metadata?.is_static === true)
      .slice(0, MAX_STATIC_ITEMS)
      .map(normalizeMemory);

    // Dynamic: session turns and recent memories without is_static flag
    const dynamicFacts = allMemories
      .filter(
        (m) =>
          m.metadata?.type === 'session_turn' ||
          (!m.metadata?.is_static && m.metadata?.type !== 'manual'),
      )
      .sort((a, b) => {
        const dateA = new Date(b.created_at || b.createdAt || 0);
        const dateB = new Date(a.created_at || a.createdAt || 0);
        return dateA - dateB;
      })
      .slice(0, MAX_DYNAMIC_ITEMS)
      .map(normalizeMemory);

    // If no explicit static/dynamic separation, treat most recent as dynamic
    // and older memories as static-like context
    if (staticFacts.length === 0 && dynamicFacts.length === 0) {
      const sorted = [...allMemories].sort((a, b) => {
        const dateA = new Date(b.created_at || b.createdAt || 0);
        const dateB = new Date(a.created_at || a.createdAt || 0);
        return dateA - dateB;
      });

      // Recent items go to dynamic
      dynamicFacts.push(
        ...sorted.slice(0, MAX_DYNAMIC_ITEMS).map(normalizeMemory),
      );
      // Older items can serve as static context
      staticFacts.push(
        ...sorted
          .slice(MAX_DYNAMIC_ITEMS, MAX_DYNAMIC_ITEMS + MAX_STATIC_ITEMS)
          .map(normalizeMemory),
      );
    }

    // Search results if query provided
    let searchResults;
    if (query) {
      const searchResult = await client.search(query, {
        user_id: userId,
        limit: MAX_SEARCH_RESULTS,
      });

      const memories = searchResult.results || searchResult || [];
      searchResults = {
        results: memories.map((r) => ({
          id: r.id,
          memory: r.memory || r.content || '',
          similarity: r.score || r.similarity,
          metadata: r.metadata || {},
        })),
        total: memories.length,
      };
    }

    return {
      profile: {
        static: staticFacts,
        dynamic: dynamicFacts,
      },
      searchResults,
    };
  } catch (error) {
    // Return empty profile on error to allow graceful degradation
    console.error('Profile simulation error:', error.message);
    return {
      profile: {
        static: [],
        dynamic: [],
      },
      searchResults: query ? { results: [], total: 0 } : undefined,
    };
  }
}

function normalizeMemory(m) {
  return {
    id: m.id,
    memory: m.memory || m.content || '',
    metadata: m.metadata || {},
    created_at: m.created_at || m.createdAt,
  };
}

module.exports = { simulateProfile };
