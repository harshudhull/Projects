import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, Droplets, Clock } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LogEntry {
  amount: number;
  time: string;
}

interface DailyLog {
  date: string;
  intake: number;
  logs: LogEntry[];
  goal: number;
}

export default function HydrationLogScreen() {
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [weeklyLogs, setWeeklyLogs] = useState<DailyLog[]>([]);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const dailyLogStr = await AsyncStorage.getItem('daily_log');
      if (dailyLogStr) {
        setDailyLog(JSON.parse(dailyLogStr));
      }

      // Load weekly logs (mock data for now)
      const weeklyLogsStr = await AsyncStorage.getItem('weekly_logs');
      if (weeklyLogsStr) {
        setWeeklyLogs(JSON.parse(weeklyLogsStr));
      }
    } catch (error) {
      console.error('Error loading logs:', error);
    }
  };

  const formatTime = (timeString: string) => {
    return timeString;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getProgressColor = (intake: number, goal: number) => {
    const percentage = (intake / goal) * 100;
    if (percentage >= 100) return '#32CD32';
    if (percentage >= 75) return '#FFD700';
    if (percentage >= 50) return '#FFA500';
    return '#FF6B6B';
  };

  return (
    <LinearGradient
      colors={['#E0F6FF', '#87CEEB']}
      style={styles.container}
    >
      {/* Add top padding for navbar */}
      <View style={styles.topSpacer} />
      
      <View style={styles.header}>
        <Calendar size={28} color="#2C3E50" />
        <Text style={styles.title}>Hydration Log</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Today's Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Today's Summary</Text>
          <Text style={styles.summaryDate}>{formatDate(new Date().toDateString())}</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Droplets size={20} color="#4682B4" />
              <Text style={styles.summaryValue}>{dailyLog?.intake || 0}ml</Text>
              <Text style={styles.summaryLabel}>Consumed</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{dailyLog?.goal || 0}ml</Text>
              <Text style={styles.summaryLabel}>Goal</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {dailyLog ? Math.round((dailyLog.intake / dailyLog.goal) * 100) : 0}%
              </Text>
              <Text style={styles.summaryLabel}>Progress</Text>
            </View>
          </View>
        </View>

        {/* Today's Detailed Logs */}
        <View style={styles.logsCard}>
          <Text style={styles.logsTitle}>Today's Water Intake History</Text>
          {dailyLog && dailyLog.logs.length > 0 ? (
            <View style={styles.logsList}>
              {dailyLog.logs.map((log, index) => (
                <View key={index} style={styles.logEntry}>
                  <View style={styles.logIcon}>
                    <Droplets size={16} color="#4682B4" />
                  </View>
                  <View style={styles.logDetails}>
                    <Text style={styles.logAmount}>{log.amount}ml</Text>
                    <View style={styles.logTimeContainer}>
                      <Clock size={12} color="#666" />
                      <Text style={styles.logTime}>{formatTime(log.time)}</Text>
                    </View>
                  </View>
                  <View style={styles.logBadge}>
                    <Text style={styles.logBadgeText}>#{index + 1}</Text>
                  </View>
                </View>
              ))}
              
              {/* Total Summary */}
              <View style={styles.totalSummary}>
                <Text style={styles.totalText}>
                  Total: {dailyLog.intake}ml in {dailyLog.logs.length} drinks
                </Text>
                <Text style={styles.remainingText}>
                  {dailyLog.intake >= dailyLog.goal 
                    ? '🎉 Goal achieved!' 
                    : `${dailyLog.goal - dailyLog.intake}ml remaining`
                  }
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Droplets size={40} color="#CCC" />
              <Text style={styles.emptyText}>No water intake recorded today</Text>
              <Text style={styles.emptySubtext}>Add your first drink on the Home screen!</Text>
            </View>
          )}
        </View>

        {/* Weekly Overview */}
        <View style={styles.weeklyCard}>
          <Text style={styles.weeklyTitle}>This Week Overview</Text>
          <View style={styles.weeklyBars}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
              const isToday = index === new Date().getDay() - 1;
              const progress = isToday && dailyLog ? (dailyLog.intake / dailyLog.goal) * 100 : Math.random() * 100;
              
              return (
                <View key={day} style={styles.weeklyBar}>
                  <View style={styles.barContainer}>
                    <View 
                      style={[
                        styles.bar,
                        { 
                          height: `${Math.max(10, progress)}%`,
                          backgroundColor: getProgressColor(progress, 100)
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.dayLabel, isToday && styles.todayLabel]}>{day}</Text>
                  {isToday && <Text style={styles.todayIndicator}>Today</Text>}
                </View>
              );
            })}
          </View>
        </View>

        {/* Recent Achievements */}
        <View style={styles.achievementsCard}>
          <Text style={styles.achievementsTitle}>Recent Achievements</Text>
          <View style={styles.achievementsList}>
            <View style={styles.achievement}>
              <Text style={styles.achievementEmoji}>🎯</Text>
              <View style={styles.achievementText}>
                <Text style={styles.achievementTitle}>Goal Reached!</Text>
                <Text style={styles.achievementDate}>Yesterday</Text>
              </View>
            </View>
            <View style={styles.achievement}>
              <Text style={styles.achievementEmoji}>🔥</Text>
              <View style={styles.achievementText}>
                <Text style={styles.achievementTitle}>3 Day Streak</Text>
                <Text style={styles.achievementDate}>2 days ago</Text>
              </View>
            </View>
            <View style={styles.achievement}>
              <Text style={styles.achievementEmoji}>⭐</Text>
              <View style={styles.achievementText}>
                <Text style={styles.achievementTitle}>First Week</Text>
                <Text style={styles.achievementDate}>1 week ago</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSpacer: {
    height: 70, // Space for top navbar
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  summaryDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4682B4',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  logsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 16,
  },
  logsList: {
    gap: 8,
  },
  logEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    gap: 12,
  },
  logIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0F6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logDetails: {
    flex: 1,
  },
  logAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  logTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  logTime: {
    fontSize: 12,
    color: '#666',
  },
  logBadge: {
    backgroundColor: '#4682B4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  logBadgeText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  totalSummary: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#E0F6FF',
    borderRadius: 12,
    alignItems: 'center',
  },
  totalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  remainingText: {
    fontSize: 14,
    color: '#4682B4',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  weeklyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  weeklyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 16,
  },
  weeklyBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  weeklyBar: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    height: 80,
    width: 20,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    width: '100%',
    borderRadius: 10,
    minHeight: 8,
  },
  dayLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  todayLabel: {
    fontWeight: 'bold',
    color: '#4682B4',
  },
  todayIndicator: {
    fontSize: 10,
    color: '#4682B4',
    fontWeight: '600',
  },
  achievementsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  achievementsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 16,
  },
  achievementsList: {
    gap: 12,
  },
  achievement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  achievementEmoji: {
    fontSize: 24,
  },
  achievementText: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  achievementDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});