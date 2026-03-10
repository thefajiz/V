import React from 'react';
import Card from '../components/Card';

// Import images from assets
import anxietyImage from '../assets/anxiety.png';
import stressImage from '../assets/stress.jpg';
import meditationImage from '../assets/med.jpg';
import helpImage from '../assets/help.jpg';

// Resources data with actual links and local images
const resourcesData = [
  {
    id: 1,
    title: "Understanding Anxiety",
    description: "Learn about the types, symptoms, and treatments for anxiety disorders.",
    link: "https://www.mayoclinichealthsystem.org/hometown-health/speaking-of-health/11-tips-for-coping-with-an-anxiety-disorder",
    imageUrl: anxietyImage
  },
  {
    id: 2,
    title: "Coping Strategies for Stress",
    description: "Discover healthy ways to manage stress in your daily life.",
    link: "https://www.cdc.gov/mental-health/living-with/index.html",
    imageUrl: stressImage
  },
  {
    id: 3,
    title: "Mindfulness Meditation Guide",
    description: "A beginner's guide to practicing mindfulness for mental clarity.",
    link: "https://www.mindful.org/meditation/mindfulness-getting-started/",
    imageUrl: meditationImage
  },
  {
    id: 4,
    title: "Seeking Professional Help",
    description: "Information on finding therapists and mental health professionals.",
    link: "https://www.mind.org.uk/information-support/guides-to-support-and-services/seeking-help-for-a-mental-health-problem/where-to-start/",
    imageUrl: helpImage
  },
];

const ResourcesPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Mental Health Resources</h1>
      <p className="mb-8 text-gray-600 dark:text-gray-400">
        Explore these resources for tips, information, and support on your mental wellness journey.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resourcesData.map((resource) => (
          <Card key={resource.id} className="flex flex-col">
            {resource.imageUrl && (
              <img src={resource.imageUrl} alt={resource.title} className="w-full h-40 object-cover rounded-t-lg" />
            )}
            <div className="p-4 flex-grow flex flex-col">
              <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{resource.title}</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4 flex-grow">{resource.description}</p>
              <a
                href={resource.link}
                target="_blank" // Open in new tab
                rel="noopener noreferrer" // Security best practice
                className="text-phthalo-green dark:text-phthalo-green-light hover:underline mt-auto self-start"
              >
                Learn More &rarr;
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ResourcesPage; 