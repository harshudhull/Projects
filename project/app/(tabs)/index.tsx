import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, Droplets, Target } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Svg, Circle, Text as SvgText } from 'react-native-svg';

interface ChildData {
  name: string;
  age: number;
  weight: number;
  hydrationGoal: number;
}

interface DailyLog {
  date: string;
  intake: number;
  logs: Array<{ amount: number; time: string }>;
  goal: number;
}

export default function HomeScreen() {
  const [childData, setChildData] = useState<ChildData | null>(null);
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [waterAmount, setWaterAmount] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const childDataStr = await AsyncStorage.getItem('child_data');
      const dailyLogStr = await AsyncStorage.getItem('daily_log');
      
      if (childDataStr) {
        setChildData(JSON.parse(childDataStr));
      }
      
      if (dailyLogStr) {
        const log = JSON.parse(dailyLogStr);
        const today = new Date().toDateString();
        
        if (log.date !== today) {
          // New day, reset log
          const newLog = {
            date: today,
            intake: 0,
            logs: [],
            goal: log.goal,
          };
          await AsyncStorage.setItem('daily_log', JSON.stringify(newLog));
          setDailyLog(newLog);
        } else {
          setDailyLog(log);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const addWaterIntake = async () => {
    if (!waterAmount || !dailyLog) return;
    
    const amount = parseInt(waterAmount);
    if (amount <= 0 || amount > 1000) {
      Alert.alert('Error', 'Please enter a valid amount (1-1000ml)');
      return;
    }

    const newIntake = dailyLog.intake + amount;
    const currentTime = new Date().toLocaleTimeString();
    
    const updatedLog = {
      ...dailyLog,
      intake: newIntake,
      logs: [...dailyLog.logs, { amount, time: currentTime }],
    };

    try {
      await AsyncStorage.setItem('daily_log', JSON.stringify(updatedLog));
      setDailyLog(updatedLog);
      setWaterAmount('');
      setModalVisible(false);
      
      // Check if goal is reached
      if (newIntake >= dailyLog.goal && dailyLog.intake < dailyLog.goal) {
        Alert.alert('🎉 Congratulations!', 'You reached your hydration goal for today!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save water intake');
    }
  };

  const getProgressPercentage = () => {
    if (!dailyLog) return 0;
    return Math.min((dailyLog.intake / dailyLog.goal) * 100, 100);
  };

  const getRemainingAmount = () => {
    if (!dailyLog) return 0;
    return Math.max(dailyLog.goal - dailyLog.intake, 0);
  };

  const HydrationMeter = () => {
    const progress = getProgressPercentage();
    const circumference = 2 * Math.PI * 80;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <View style={styles.meterContainer}>
        <Svg width="200" height="140" viewBox="0 0 200 140">
          {/* Background arc */}
          <Circle
            cx="100"
            cy="100"
            r="80"
            stroke="#E5E5E5"
            strokeWidth="12"
            fill="none"
            strokeDasharray={`${circumference / 2} ${circumference / 2}`}
            transform="rotate(-90 100 100)"
          />
          {/* Progress arc */}
          <Circle
            cx="100"
            cy="100"
            r="80"
            stroke="#4682B4"
            strokeWidth="12"
            fill="none"
            strokeDasharray={`${circumference / 2} ${circumference / 2}`}
            strokeDashoffset={strokeDashoffset / 2}
            transform="rotate(-90 100 100)"
            strokeLinecap="round"
          />
          <SvgText
            x="100"
            y="85"
            textAnchor="middle"
            fontSize="24"
            fontWeight="bold"
            fill="#4682B4"
          >
            {dailyLog?.intake || 0}ml
          </SvgText>
          <SvgText
            x="100"
            y="105"
            textAnchor="middle"
            fontSize="14"
            fill="#666"
          >
            {progress.toFixed(0)}% Complete
          </SvgText>
        </Svg>
        
        {/* Goal Display */}
        <View style={styles.goalContainer}>
          <Target size={20} color="#4682B4" />
          <Text style={styles.goalText}>Daily Goal: {dailyLog?.goal || 0}ml</Text>
        </View>
        
        {/* Remaining Amount */}
        <View style={styles.remainingContainer}>
          <Droplets size={18} color="#FF6B6B" />
          <Text style={styles.remainingText}>
            {getRemainingAmount()}ml remaining to reach goal
          </Text>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#E0F6FF', '#87CEEB']}
      style={styles.container}
    >
      {/* Add top padding for navbar */}
      <View style={styles.topSpacer} />
      
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi {childData?.name || 'there'}! 👋</Text>
        <Text style={styles.subGreeting}>Let's stay hydrated today!</Text>
      </View>

      <View style={styles.meterSection}>
        <HydrationMeter />
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#32CD32', '#228B22']}
            style={styles.addButtonGradient}
          >
            <Plus size={40} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Droplets size={24} color="#4682B4" />
          <Text style={styles.statValue}>{getProgressPercentage().toFixed(0)}%</Text>
          <Text style={styles.statLabel}>Progress</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{dailyLog?.logs.length || 0}</Text>
          <Text style={styles.statLabel}>Times today</Text>
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Water Intake</Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Amount in ml"
                value={waterAmount}
                onChangeText={setWaterAmount}
                keyboardType="numeric"
                autoFocus
              />
            </View>

            <View style={styles.quickButtons}>
              {[100, 200, 250, 500].map((amount) => (
                <TouchableOpacity
                  key={amount}
                  style={styles.quickButton}
                  onPress={() => setWaterAmount(amount.toString())}
                >
                  <Text style={styles.quickButtonText}>{amount}ml</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.addButtonModal]}
                onPress={addWaterIntake}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: '#4682B4',
  },
  meterSection: {
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  meterContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  goalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    gap: 8,
  },
  goalText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4682B4',
  },
  remainingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    gap: 8,
  },
  remainingText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FF6B6B',
  },
  addButton: {
    position: 'absolute',
    bottom: -10,
    right: 80,
    borderRadius: 35,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  addButtonGradient: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    marginTop: 20,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    textAlign: 'center',
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickButton: {
    backgroundColor: '#E0F6FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  quickButtonText: {
    color: '#4682B4',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  addButtonModal: {
    backgroundColor: '#32CD32',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});