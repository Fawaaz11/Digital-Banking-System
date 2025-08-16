import React, { useState } from 'react';
import axios from 'axios';

const TransactionForm = ({ type, onSuccess, accountNumber }) => {
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    toAccountNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let endpoint = '';
      let payload = {
        amount: parseFloat(formData.amount),
        description: formData.description
      };

      switch (type) {
        case 'deposit':
          endpoint = '/api/account/deposit';
          break;
        case 'withdraw':
          endpoint = '/api/account/withdraw';
          break;
        case 'transfer':
          endpoint = '/api/account/transfer';
          payload.toAccountNumber = formData.toAccountNumber;
          break;
        default:
          throw new Error('Invalid transaction type');
      }

      const response = await axios.post(endpoint, payload);
      
      setSuccess(`${type.charAt(0).toUpperCase() + type.slice(1)} successful!`);
      setFormData({ amount: '', description: '', toAccountNumber: '' });
      
      if (onSuccess) {
        onSuccess();
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Transaction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case 'deposit':
        return 'bg-green-600 hover:bg-green-700';
      case 'withdraw':
        return 'bg-red-600 hover:bg-red-700';
      case 'transfer':
        return 'bg-blue-600 hover:bg-blue-700';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'deposit':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        );
      case 'withdraw':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        );
      case 'transfer':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center mb-4">
        <div className={`p-2 rounded-lg ${type === 'deposit' ? 'bg-green-100' : type === 'withdraw' ? 'bg-red-100' : 'bg-blue-100'}`}>
          {getTypeIcon()}
        </div>
        <h3 className="ml-3 text-lg font-medium text-gray-900">
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount Field */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Amount (USD)
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">$</span>
            </div>
            <input
              type="number"
              name="amount"
              id="amount"
              step="0.01"
              min="0.01"
              required
              value={formData.amount}
              onChange={handleInputChange}
              className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* To Account Number (for transfers only) */}
        {type === 'transfer' && (
          <div>
            <label htmlFor="toAccountNumber" className="block text-sm font-medium text-gray-700">
              To Account Number
            </label>
            <input
              type="text"
              name="toAccountNumber"
              id="toAccountNumber"
              required
              value={formData.toAccountNumber}
              onChange={handleInputChange}
              className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="Enter recipient account number"
            />
          </div>
        )}

        {/* Description Field */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <input
            type="text"
            name="description"
            id="description"
            value={formData.description}
            onChange={handleInputChange}
            className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            placeholder={`${type} description`}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${getTypeColor()} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loading ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            <div className="flex items-center">
              {getTypeIcon()}
              <span className="ml-2">
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </span>
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;