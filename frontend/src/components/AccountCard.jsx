import React from 'react';

const AccountCard = ({ accountData }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getAccountTypeIcon = (accountType) => {
    if (accountType === 'savings') {
      return (
        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      );
    } else {
      return (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      );
    }
  };

  const getAccountTypeColor = (accountType) => {
    return accountType === 'savings' ? 'text-green-600' : 'text-blue-600';
  };

  const getAccountTypeBg = (accountType) => {
    return accountType === 'savings' ? 'bg-green-100' : 'bg-blue-100';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Account Overview</h2>
        <div className={`${getAccountTypeBg(accountData.accountType)} p-2 rounded-lg`}>
          {getAccountTypeIcon(accountData.accountType)}
        </div>
      </div>

      <div className="space-y-4">
        {/* Account Number */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">Account Number</span>
          <span className="text-sm font-mono text-gray-900">
            {accountData.accountNumber}
          </span>
        </div>

        {/* Account Type */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">Account Type</span>
          <span className={`text-sm font-medium ${getAccountTypeColor(accountData.accountType)}`}>
            {accountData.accountType.charAt(0).toUpperCase() + accountData.accountType.slice(1)}
          </span>
        </div>

        {/* Balance */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Current Balance</span>
            <span className="text-2xl font-bold text-gray-900">
              {formatCurrency(accountData.balance)}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">Status</span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <svg className="w-2 h-2 mr-1" fill="currentColor" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="3" />
            </svg>
            Active
          </span>
        </div>
      </div>

      {/* Quick Info */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-xs text-gray-500">Account Created</div>
            <div className="text-sm font-medium text-gray-900">
              {new Date(accountData.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Last Updated</div>
            <div className="text-sm font-medium text-gray-900">
              {new Date(accountData.updatedAt || accountData.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountCard;