const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    accountNumber: {
        type: String,
        required: true,
        unique: true
    },
    balance: {
        type: Number,
        default: 0,
        min: 0
    },
    accountType: {
        type: String,
        enum: ['savings', 'checking'],
        default: 'savings'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate account number before saving
accountSchema.pre('save', function(next) {
    if (this.isNew) {
        this.accountNumber = 'ACC' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
    next();
});

// Method to update balance
accountSchema.methods.updateBalance = function(amount) {
    this.balance += amount;
    return this.save();
};

// Method to check if sufficient funds
accountSchema.methods.hasSufficientFunds = function(amount) {
    return this.balance >= amount;
};

module.exports = mongoose.model('Account', accountSchema);