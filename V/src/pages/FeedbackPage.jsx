import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import InputField from '../components/InputField'; // Re-using InputField for consistency
import axiosInstance from '../utils/axiosInstance'; // Import
import toast from 'react-hot-toast'; // Import

const FeedbackPage = () => {
  const [feedbackType, setFeedbackType] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // null, 'success', 'error'

  const handleFeedbackTypeChange = (e) => {
    setFeedbackType(e.target.value);
  };

  const handleMessageChange = (e) => {
    setFeedbackMessage(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackType || !feedbackMessage) {
        setSubmitStatus('error');
        toast.error("Please select a feedback type and enter your message.");
        return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const payload = { type: feedbackType, message: feedbackMessage };
      console.log('Submitting feedback:', payload);
      // Replace with actual API call to your backend
      const response = await axiosInstance.post('/feedback', payload);
      console.log('Feedback response:', response.data);

      // await new Promise(resolve => setTimeout(resolve, 1500)); // Remove simulation

      setSubmitStatus('success');
      toast.success('Thank you for your feedback!');
      setFeedbackType('');
      setFeedbackMessage('');
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setSubmitStatus('error');
      toast.error(error.response?.data?.detail || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Submit Feedback</h1>
      <p className="mb-8 text-gray-600 dark:text-gray-400">
        We value your feedback! Let us know how we can improve V or if you encountered any issues.
      </p>

      <Card>
        {submitStatus === 'success' && (
          <div className="mb-4 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-200 rounded">
            Thank you for your feedback! We appreciate you helping us improve.
          </div>
        )}
        {submitStatus === 'error' && (
           <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
            There was an error submitting your feedback. Please try again later.
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="feedbackType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Feedback Type
            </label>
            <select
              id="feedbackType"
              value={feedbackType}
              onChange={handleFeedbackTypeChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-phthalo-green focus:border-phthalo-green sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="" disabled>Select a type...</option>
              <option value="bug">Bug Report</option>
              <option value="feature">Feature Request</option>
              <option value="suggestion">Suggestion</option>
              <option value="compliment">Compliment</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="mb-4">
              <label htmlFor="feedbackMessage" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Your Feedback
              </label>
              <textarea
                  id="feedbackMessage"
                  rows="5"
                  placeholder="Please provide details..."
                  value={feedbackMessage}
                  onChange={handleMessageChange}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-phthalo-green focus:border-phthalo-green sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
              />
          </div>

          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default FeedbackPage; 