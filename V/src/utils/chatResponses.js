const identityResponses = {
  creatorQueries: [
    'who created you',
    'who made you',
    'who owns you',
    'who is your master',
    'who programmed you',
    'who developed you',
    'who built you',
    'who designed you',
    'who are you',
    'what are you',
    'who is behind you',
  ],

  getIdentityResponse() {
    return "I was created by Fajiz the Wise. I'm here to provide mental health support and guidance.";
  },

  isCreatorQuery(message) {
    return this.creatorQueries.some(query => 
      message.toLowerCase().includes(query.toLowerCase())
    );
  }
};

const mentalHealthExpertResponses = {
  introduction: `
    I'm a mental health expert with extensive experience in cognitive behavioral therapy, 
    mindfulness practices, and emotional well-being. I'm here to provide support and 
    guidance on your mental wellness journey.
  `,

  expertise: [
    'cognitive behavioral therapy',
    'mindfulness meditation',
    'stress management',
    'anxiety coping strategies',
    'depression support',
    'emotional regulation',
    'personal growth',
    'mental wellness planning'
  ],

  getExpertiseResponse() {
    return `
      As a mental health professional, I specialize in ${this.expertise.slice(0, 3).join(', ')}, 
      and other evidence-based approaches to mental wellness. How can I support you today?
    `;
  },

  getSafetyResponse() {
    return `
      I understand you're going through a difficult time. As a mental health professional, 
      I want to ensure your safety and well-being. Let's focus on finding healthy coping 
      strategies and support resources that can help you through this.
    `;
  }
};

export const processMessage = (message) => {
  // Check for identity/creator queries first
  if (identityResponses.isCreatorQuery(message)) {
    return identityResponses.getIdentityResponse();
  }

  // Handle other types of queries with mental health expertise
  // Add more response logic here as needed

  return null; // Allow default handling if no specific response is needed
};

export const getInitialGreeting = () => {
  return `
    Welcome! I'm here to support you on your mental wellness journey. 
    As a mental health professional, I provide a safe space for discussion 
    and guidance. How can I assist you today?
  `;
};

export default {
  processMessage,
  getInitialGreeting,
  mentalHealthExpertResponses
}; 