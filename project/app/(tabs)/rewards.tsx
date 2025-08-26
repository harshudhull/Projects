import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Award, Star, Trophy, Target, Zap } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

export default function RewardsScreen() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const dailyLogStr = await AsyncStorage.getItem('daily_log');
      let currentIntake = 0;
      let currentGoal = 1500;
      
      if (dailyLogStr) {
        const dailyLog = JSON.parse(dailyLogStr);
        currentIntake = dailyLog.intake;
        currentGoal = dailyLog.goal;
      }

      const achievementsList: Achievement[] = [
        {
          id: '1',
          title: 'First Drop',
          description: 'Log your first water intake',
          icon: '💧',
          unlocked: currentIntake > 0,
        },
        {
          id: '2',
          title: 'Quarter Way There',
          description: 'Reach 25% of your daily goal',
          icon: '🌱',
          unlocked: currentIntake >= currentGoal * 0.25,
          progress: Math.min(currentIntake, currentGoal * 0.25),
          target: currentGoal * 0.25,
        },
        {
          id: '3',
          title: 'Halfway Hero',
          description: 'Reach 50% of your daily goal',
          icon: '⭐',
          unlocked: currentIntake >= currentGoal * 0.5,
          progress: Math.min(currentIntake, currentGoal * 0.5),
          target: currentGoal * 0.5,
        },
        {
          id: '4',
          title: 'Almost There',
          description: 'Reach 75% of your daily goal',
          icon: '🔥',
          unlocked: currentIntake >= currentGoal * 0.75,
          progress: Math.min(currentIntake, currentGoal * 0.75),
          target: currentGoal * 0.75,
        },
        {
          id: '5',
          title: 'Goal Crusher',
          description: 'Complete your daily hydration goal',
          icon: '🏆',
          unlocked: currentIntake >= currentGoal,
          progress: Math.min(currentIntake, currentGoal),
          target: currentGoal,
        },
        {
          id: '6',
          title: 'Overachiever',
          description: 'Exceed your daily goal by 20%',
          icon: '🌟',
          unlocked: currentIntake >= currentGoal * 1.2,
          progress: Math.min(currentIntake, currentGoal * 1.2),
          target: currentGoal * 1.2,
        },
        {
          id: '7',
          title: 'Consistency King',
          description: 'Maintain a 3-day streak',
          icon: '👑',
          unlocked: false, // This would be calculated based on historical data
        },
        {
          id: '8',
          title: 'Week Warrior',
          description: 'Complete 7 days in a row',
          icon: '🗡️',
          unlocked: false, // This would be calculated based on historical data
        },
      ];

      setAchievements(achievementsList);
      setTotalPoints(achievementsList.filter(a => a.unlocked).length * 10);
    } catch (error) {
      console.error('Error loading achievements:', error);
    }
  };

  const getProgressPercentage = (achievement: Achievement) => {
    if (!achievement.progress || !achievement.target) return 0;
    return Math.min((achievement.progress / achievement.target) * 100, 100);
  };

  const AchievementCard = ({ achievement }: { achievement: Achievement }) => {
    const isUnlocked = achievement.unlocked;
    const hasProgress = achievement.progress !== undefined && achievement.target !== undefined;
    
    return (
      <TouchableOpacity 
        style={[styles.achievementCard, isUnlocked && styles.unlockedCard]}
        activeOpacity={0.8}
      >
        <View style={styles.achievementContent}>
          <View style={[styles.iconContainer, isUnlocked && styles.unlockedIcon]}>
            <Text style={styles.achievementEmoji}>{achievement.icon}</Text>
          </View>
          
          <View style={styles.achievementDetails}>
            <Text style={[styles.achievementTitle, isUnlocked && styles.unlockedTitle]}>
              {achievement.title}
            </Text>
            <Text style={styles.achievementDescription}>
              {achievement.description}
            </Text>
            
            {hasProgress && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${getProgressPercentage(achievement)}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {Math.round(achievement.progress!)}ml / {Math.round(achievement.target!)}ml
                </Text>
              </View>
            )}
          </View>
          
          {isUnlocked && (
            <View style={styles.unlockedBadge}>
              <Trophy size={16} color="#FFD700" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient
      colors={['#FFE4E1', '#FFC0CB', '#FF69B4']}
      style={styles.container}
    >
      {/* Add top padding for navbar */}
      <View style={styles.topSpacer} />
      
      <View style={styles.header}>
        <Award size={28} color="#2C3E50" />
        <Text style={styles.title}>Rewards</Text>
      </View>

      {/* Points Display */}
      <View style={styles.pointsCard}>
        <View style={styles.pointsContent}>
          <Star size={32} color="#FFD700" />
          <View style={styles.pointsText}>
            <Text style={styles.pointsValue}>{totalPoints}</Text>
            <Text style={styles.pointsLabel}>Total Points</Text>
          </View>
        </View>
        <Image 
          source={{ uri: 'https://images.pexels.com/photos/1109541/pexels-photo-1109541.jpeg?auto=compress&cs=tinysrgb&w=150' }}
          style={styles.celebrationImage}
          resizeMode="cover"
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Motivational Section */}
        <View style={styles.motivationCard}>
          <Text style={styles.motivationTitle}>Keep Going! 🎯</Text>
          <Text style={styles.motivationText}>
            Every drop counts towards building healthy habits. You're doing amazing!
          </Text>
        </View>

        {/* Achievements Grid */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </View>
        </View>

        {/* Coming Soon */}
        <View style={styles.comingSoonCard}>
          <Zap size={24} color="#FF6B6B" />
          <Text style={styles.comingSoonTitle}>More Rewards Coming Soon!</Text>
          <Text style={styles.comingSoonText}>
            We're working on exciting new badges, challenges, and surprises for you!
          </Text>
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
  pointsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  pointsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  pointsText: {
    alignItems: 'flex-start',
  },
  pointsValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  pointsLabel: {
    fontSize: 14,
    color: '#666',
  },
  celebrationImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  motivationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  motivationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  motivationText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  achievementsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 16,
  },
  achievementsGrid: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    opacity: 0.6,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  unlockedCard: {
    opacity: 1,
    elevation: 3,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  achievementContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockedIcon: {
    backgroundColor: '#FFF8DC',
  },
  achievementEmoji: {
    fontSize: 24,
  },
  achievementDetails: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 4,
  },
  unlockedTitle: {
    color: '#2C3E50',
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4682B4',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  unlockedBadge: {
    marginLeft: 8,
  },
  comingSoonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 12,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});