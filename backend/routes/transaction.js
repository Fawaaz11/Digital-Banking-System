const express = require('express');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Get transaction history for user
router.get('/history', authenticateToken, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        const transactions = await Transaction.find({
            $or: [
                { fromAccount: account._id },
                { toAccount: account._id }
            ]
        })
        .populate('fromAccount', 'accountNumber')
        .populate('toAccount', 'accountNumber')
        .sort({ createdAt: -1 })
        .limit(50);

        const formattedTransactions = transactions.map(transaction => ({
            id: transaction.transactionId,
            type: transaction.type,
            amount: transaction.amount,
            description: transaction.description,
            date: transaction.createdAt,
            status: transaction.status,
            fromAccount: transaction.fromAccount ? transaction.fromAccount.accountNumber : null,
            toAccount: transaction.toAccount ? transaction.toAccount.accountNumber : null
        }));

        res.json(formattedTransactions);
    } catch (error) {
        console.error('Get transaction history error:', error);
        res.status(500).json({ message: 'Failed to get transaction history' });
    }
});

// Get transaction statistics for user
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        const stats = await Transaction.aggregate([
            {
                $match: {
                    $or: [
                        { fromAccount: account._id },
                        { toAccount: account._id }
                    ]
                }
            },
            {
                $group: {
                    _id: null,
                    totalTransactions: { $sum: 1 },
                    totalDeposits: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$type', 'deposit'] }, { $eq: ['$toAccount', account._id] }] },
                                '$amount',
                                0
                            ]
                        }
                    },
                    totalWithdrawals: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$type', 'withdrawal'] }, { $eq: ['$fromAccount', account._id] }] },
                                '$amount',
                                0
                            ]
                        }
                    },
                    totalTransfers: {
                        $sum: {
                            $cond: [
                                { $eq: ['$type', 'transfer'] },
                                '$amount',
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        res.json(stats[0] || {
            totalTransactions: 0,
            totalDeposits: 0,
            totalWithdrawals: 0,
            totalTransfers: 0
        });
    } catch (error) {
        console.error('Get transaction stats error:', error);
        res.status(500).json({ message: 'Failed to get transaction statistics' });
    }
});

// Get specific transaction by ID
router.get('/:transactionId', authenticateToken, async (req, res) => {
    try {
        const { transactionId } = req.params;
        const account = await Account.findOne({ userId: req.user._id });
        
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        const transaction = await Transaction.findOne({
            transactionId: transactionId,
            $or: [
                { fromAccount: account._id },
                { toAccount: account._id }
            ]
        })
        .populate('fromAccount', 'accountNumber')
        .populate('toAccount', 'accountNumber');

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        res.json({
            id: transaction.transactionId,
            type: transaction.type,
            amount: transaction.amount,
            description: transaction.description,
            date: transaction.createdAt,
            status: transaction.status,
            fromAccount: transaction.fromAccount ? transaction.fromAccount.accountNumber : null,
            toAccount: transaction.toAccount ? transaction.toAccount.accountNumber : null
        });
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({ message: 'Failed to get transaction' });
    }
});

// Admin: Get all transactions
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate('fromAccount', 'accountNumber userId')
            .populate('toAccount', 'accountNumber userId')
            .sort({ createdAt: -1 })
            .limit(100);

        const formattedTransactions = transactions.map(transaction => ({
            id: transaction.transactionId,
            type: transaction.type,
            amount: transaction.amount,
            description: transaction.description,
            date: transaction.createdAt,
            status: transaction.status,
            fromAccount: transaction.fromAccount ? transaction.fromAccount.accountNumber : null,
            toAccount: transaction.toAccount ? transaction.toAccount.accountNumber : null
        }));

        res.json(formattedTransactions);
    } catch (error) {
        console.error('Get all transactions error:', error);
        res.status(500).json({ message: 'Failed to get all transactions' });
    }
});

module.exports = router;