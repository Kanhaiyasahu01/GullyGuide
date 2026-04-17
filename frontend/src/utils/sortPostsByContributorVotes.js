/**
 * Utility function to sort posts by contributor's vote count and creation date
 * 
 * Sorting criteria:
 * 1. Primary: Contributor's vote count (descending - highest votes first)
 * 2. Secondary: Creation date (descending - most recent first)
 * 
 * @param {Array} posts - Array of post objects (news, events, jobs, etc.)
 * @param {Object} contributorVotes - Map of contributorId -> vote count
 * @param {String} creatorField - Field name for creator reference ('createdBy' or 'postedBy')
 * @param {String} dateField - Field name for creation date ('createdAt', 'date', etc.)
 * @returns {Array} Sorted array of posts
 */
export const sortPostsByContributorVotes = (
  posts,
  contributorVotes = {},
  creatorField = 'createdBy',
  dateField = 'createdAt'
) => {
  if (!Array.isArray(posts) || posts.length === 0) return posts;

  return [...posts].sort((a, b) => {
    // Get creator IDs
    const creatorA = a[creatorField]?._id || a[creatorField];
    const creatorB = b[creatorField]?._id || b[creatorField];

    // Get vote counts (default to 0 if not found)
    const votesA = contributorVotes[creatorA] || 0;
    const votesB = contributorVotes[creatorB] || 0;

    // Primary sort: by contributor votes (descending - higher votes first)
    if (votesA !== votesB) {
      return votesB - votesA;
    }

    // Secondary sort: by creation date (descending - most recent first)
    const dateA = new Date(a[dateField] || 0).getTime();
    const dateB = new Date(b[dateField] || 0).getTime();
    return dateB - dateA;
  });
};

/**
 * Fetch contributor vote counts and return a map
 * @param {Function} api - Axios API instance
 * @returns {Promise<Object>} Map of contributorId -> vote count
 */
export const fetchContributorVotes = async (api) => {
  try {
    const response = await api.get('/contributor/all');
    const voteMap = {};
    
    if (Array.isArray(response.data)) {
      response.data.forEach(contributor => {
        voteMap[contributor._id] = contributor.votes || 0;
      });
    }
    
    return voteMap;
  } catch (error) {
    console.error('Error fetching contributor votes:', error);
    return {};
  }
};
