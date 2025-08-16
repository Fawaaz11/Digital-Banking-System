const express = require('express');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { authenticateToken, rateLimit } = require('../middleware/authMiddleware');

const router = express.Router();

// Get account balance
router.get('/balance', authenticateToken, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        res.json({
            accountNumber: account.accountNumber,
            balance: account.balance,
            accountType: account.accountType
        });
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({ message: 'Failed to get balance' });
    }
});

// Deposit money
router.post('/deposit', authenticateToken, rateLimit, async (req, res) => {
    try {
        const { amount, description } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        // Update account balance
        await account.updateBalance(amount);

        // Create transaction record
        const transaction = new Transaction({
            type: 'deposit',
            amount: amount,
            toAccount: account._id,
            description: description || 'Deposit'
        });

        await transaction.save();

        res.json({
            message: 'Deposit successful',
            newBalance: account.balance,
            transaction: transaction.formatForDisplay()
        });
    } catch (error) {
        console.error('Deposit error:', error);
        res.status(500).json({ message: 'Deposit failed' });
    }
});

// Withdraw money
router.post('/withdraw', authenticateToken, rateLimit, async (req, res) => {
    try {
        const { amount, description } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        // Check if sufficient funds
        if (!account.hasSufficientFunds(amount)) {
            return res.status(400).json({ message: 'Insufficient funds' });
        }

        // Update account balance
        await account.updateBalance(-amount);

        // Create transaction record
        const transaction = new Transaction({
            type: 'withdrawal',
            amount: amount,
            fromAccount: account._id,
            description: description || 'Withdrawal'
        });

        await transaction.save();

        res.json({
            message: 'Withdrawal successful',
            newBalance: account.balance,
            transaction: transaction.formatForDisplay()
        });
    } catch (error) {
        console.error('Withdrawal error:', error);
        res.status(500).json({ message: 'Withdrawal failed' });
    }
});

// Transfer money
router.post('/transfer', authenticateToken, rateLimit, async (req, res) => {
    try {
        const { toAccountNumber, amount, description } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        if (!toAccountNumber) {
            return res.status(400).json({ message: 'Recipient account number required' });
        }

        // Get sender's account
        const fromAccount = await Account.findOne({ userId: req.user._id });
        if (!fromAccount) {
            return res.status(404).json({ message: 'Account not found' });
        }

        // Check if sufficient funds
        if (!fromAccount.hasSufficientFunds(amount)) {
            return res.status(400).json({ message: 'Insufficient funds' });
        }

        // Get recipient's account
        const toAccount = await Account.findOne({ accountNumber: toAccountNumber });
        if (!toAccount) {
            return res.status(404).json({ message: 'Recipient account not found' });
        }

        // Prevent self-transfer
        if (fromAccount._id.toString() === toAccount._id.toString()) {
            return res.status(400).json({ message: 'Cannot transfer to same account' });
        }

        // Update both account balances
        await fromAccount.updateBalance(-amount);
        await toAccount.updateBalance(amount);

        // Create transaction record
        const transaction = new Transaction({
            type: 'transfer',
            amount: amount,
            fromAccount: fromAccount._id,
            toAccount: toAccount._id,
            description: description || 'Transfer'
        });

        await transaction.save();

        res.json({
            message: 'Transfer successful',
            newBalance: fromAccount.balance,
            transaction: transaction.formatForDisplay()
        });
    } catch (error) {
        console.error('Transfer error:', error);
        res.status(500).json({ message: 'Transfer failed' });
    }
});

// Get account details
router.get('/details', authenticateToken, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found' });
        }

        res.json({
            accountNumber: account.accountNumber,
            balance: account.balance,
            accountType: account.accountType,
            isActive: account.isActive,
            createdAt: account.createdAt
        });
    } catch (error) {
        console.error('Get account details error:', error);
        res.status(500).json({ message: 'Failed to get account details' });
    }
});

module.exports = router;