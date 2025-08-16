const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    transactionId: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        enum: ['deposit', 'withdrawal', 'transfer'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account'
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account'
    },
    description: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'completed'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate transaction ID before saving
transactionSchema.pre('save', function(next) {
    if (this.isNew) {
        this.transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
    next();
});

// Method to format transaction for display
transactionSchema.methods.formatForDisplay = function() {
    return {
        id: this.transactionId,
        type: this.type,
        amount: this.amount,
        description: this.description,
        date: this.createdAt,
        status: this.status
    };
};

// Static method to get transaction statistics
transactionSchema.statics.getStats = function(userId) {
    return this.aggregate([
        {
            $lookup: {
                from: 'accounts',
                localField: 'fromAccount',
                foreignField: '_id',
                as: 'fromAccountDetails'
            }
        },
        {
            $lookup: {
                from: 'accounts',
                localField: 'toAccount',
                foreignField: '_id',
                as: 'toAccountDetails'
            }
        },
        {
            $match: {
                $or: [
                    { 'fromAccountDetails.userId': mongoose.Types.ObjectId(userId) },
                    { 'toAccountDetails.userId': mongoose.Types.ObjectId(userId) }
                ]
            }
        },
        {
            $group: {
                _id: null,
                totalTransactions: { $sum: 1 },
                totalAmount: { $sum: '$amount' },
                avgAmount: { $avg: '$amount' }
            }
        }
    ]);
};

module.exports = mongoose.model('Transaction', transactionSchema);