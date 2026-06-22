import { useEffect, useCallback } from 'react';
import { useNotificationSync } from './useSyncHooks';
import {
    collectionNotificationService,
    MissedCall,
    CallbackSchedule,
    PTPRecord
} from '../services/collectionNotificationService';

export const useCollectionNotifications = () => {
    const { addNotification } = useNotificationSync();

    // Initialize the service with the notification callback
    useEffect(() => {
        collectionNotificationService.setNotificationCallback(addNotification);
    }, [addNotification]);

    // Mock data generators for testing
    const generateMockMissedCalls = useCallback((): MissedCall[] => {
        return [
            {
                debtorId: 'D001',
                debtorName: 'John Smith',
                phoneNumber: '+1234567890',
                accountNumber: 'ACC001',
                missedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                callDuration: 0,
                callType: 'inbound'
            },
            {
                debtorId: 'D002',
                debtorName: 'Sarah Johnson',
                phoneNumber: '+1987654321',
                accountNumber: 'ACC002',
                missedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                callDuration: 0,
                callType: 'inbound'
            },
            {
                debtorId: 'D007',
                debtorName: 'Michael Davis',
                phoneNumber: '+1555123456',
                accountNumber: 'ACC007',
                missedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
                callDuration: 0,
                callType: 'inbound'
            },
            {
                debtorId: 'D008',
                debtorName: 'Jennifer Wilson',
                phoneNumber: '+1555987654',
                accountNumber: 'ACC008',
                missedAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
                callDuration: 0,
                callType: 'inbound'
            }
        ];
    }, []);

    const generateMockCallbacks = useCallback((): CallbackSchedule[] => {
        return [
            {
                debtorId: 'D003',
                debtorName: 'Michael Brown',
                scheduledTime: new Date(Date.now() + 25 * 60 * 1000), // 25 minutes from now
                scheduledBy: 'Collector A',
                accountNumber: 'ACC003',
                notes: 'Follow up on payment plan discussion'
            },
            {
                debtorId: 'D004',
                debtorName: 'Emily Davis',
                scheduledTime: new Date(Date.now() + 45 * 60 * 1000), // 45 minutes from now
                scheduledBy: 'Collector B',
                accountNumber: 'ACC004',
                notes: 'Discuss hardship options'
            }
        ];
    }, []);

    const generateMockPTPs = useCallback((): PTPRecord[] => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        return [
            {
                debtorId: 'D005',
                debtorName: 'Robert Wilson',
                amount: 1250.00,
                promiseDate: yesterday, // Expired yesterday
                createdDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                status: 'active',
                accountNumber: 'ACC005'
            },
            {
                debtorId: 'D006',
                debtorName: 'Lisa Anderson',
                amount: 850.50,
                promiseDate: today, // Due today
                createdDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                status: 'active',
                accountNumber: 'ACC006'
            }
        ];
    }, []);

    // Function to check and generate collection notifications
    const checkCollectionNotifications = useCallback(() => {
        // In a real application, these would come from API calls
        const missedCalls = generateMockMissedCalls();
        const callbacks = generateMockCallbacks();
        const ptps = generateMockPTPs();

        // Check for missed calls
        collectionNotificationService.checkMissedCalls(missedCalls);

        // Check for callback reminders
        collectionNotificationService.checkCallbackReminders(callbacks);

        // Check for expired PTPs
        collectionNotificationService.checkExpiredPTPs(ptps);
    }, [generateMockMissedCalls, generateMockCallbacks, generateMockPTPs]);

    // Function to manually create specific notifications for testing
    const createTestNotifications = useCallback(() => {
        // Create multiple missed call notifications
        collectionNotificationService.createMissedCallNotification({
            debtorId: 'TEST001',
            debtorName: 'Alex Rodriguez',
            phoneNumber: '+1555000001',
            accountNumber: 'TEST001',
            missedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
            callDuration: 0,
            callType: 'inbound'
        });

        collectionNotificationService.createMissedCallNotification({
            debtorId: 'TEST009',
            debtorName: 'Maria Garcia',
            phoneNumber: '+1555000009',
            accountNumber: 'TEST009',
            missedAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
            callDuration: 0,
            callType: 'inbound'
        });

        collectionNotificationService.createMissedCallNotification({
            debtorId: 'TEST010',
            debtorName: 'David Thompson',
            phoneNumber: '+1555000010',
            accountNumber: 'TEST010',
            missedAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
            callDuration: 0,
            callType: 'inbound'
        });

        // Create a callback reminder
        collectionNotificationService.createCallbackReminderNotification({
            debtorId: 'TEST002',
            debtorName: 'Test Debtor 2',
            scheduledTime: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
            scheduledBy: 'Test Collector',
            accountNumber: 'TEST002'
        });

        // Create an expired PTP notification
        collectionNotificationService.createPTPExpiredNotification({
            debtorId: 'TEST003',
            debtorName: 'Test Debtor 3',
            amount: 2500.00,
            promiseDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
            createdDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            status: 'active',
            accountNumber: 'TEST003'
        });

        // Create a PTP due today notification
        collectionNotificationService.createPTPDueTodayNotification({
            debtorId: 'TEST004',
            debtorName: 'Test Debtor 4',
            amount: 1800.75,
            promiseDate: new Date(), // Today
            createdDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            status: 'active',
            accountNumber: 'TEST004'
        });

        // Create a follow-up notification
        collectionNotificationService.createFollowUpNotification(
            'TEST005',
            'Test Debtor 5',
            'TEST005'
        );
    }, []);

    // Function to create additional missed calls for testing
    const createMissedCallsTest = useCallback(() => {
        const missedCallNames = [
            'Robert Johnson', 'Linda Williams', 'James Brown', 'Patricia Jones',
            'Christopher Miller', 'Barbara Davis', 'Daniel Wilson', 'Susan Moore',
            'Matthew Taylor', 'Dorothy Anderson', 'Anthony Thomas', 'Nancy Jackson'
        ];

        missedCallNames.forEach((name, index) => {
            const minutesAgo = Math.floor(Math.random() * 180) + 5; // 5-185 minutes ago
            collectionNotificationService.createMissedCallNotification({
                debtorId: `MISSED_${index + 1}`,
                debtorName: name,
                phoneNumber: `+1555${String(index + 1).padStart(3, '0')}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                accountNumber: `MISSED_ACC_${index + 1}`,
                missedAt: new Date(Date.now() - minutesAgo * 60 * 1000),
                callDuration: 0,
                callType: 'inbound'
            });
        });
    }, []);

    return {
        checkCollectionNotifications,
        createTestNotifications,
        createMissedCallsTest,
        collectionNotificationService
    };
};