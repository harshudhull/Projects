import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Baby, Scale, Calendar } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ChildDetailsScreen() {
  const [childName, setChildName] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');

  const calculateHydrationGoal = (age: number, weight: number) => {
    // Basic hydration calculation for children
    // Age-based baseline + weight-based adjustment
    let baseAmount = 0;
    
    if (age <= 3) {
      baseAmount = 1000; // 1 liter
    } else if (age <= 8) {
      baseAmount = 1200; // 1.2 liters
    } else if (age <= 13) {
      baseAmount = 1500; // 1.5 liters
    } else {
      baseAmount = 1800; // 1.8 liters
    }
    
    // Add 100ml per kg above 20kg
    if (weight > 20) {
      baseAmount += (weight - 20) * 100;
    }
    
    return Math.max(1000, Math.min(2500, baseAmount)); // Between 1L and 2.5L
  };

  const handleSaveDetails = async () => {
    if (!childName || !age || !weight) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const ageNum = parseInt(age);
    const weightNum = parseFloat(weight);

    if (ageNum < 1 || ageNum > 16) {
      Alert.alert('Error', 'Age must be between 1 and 16 years');
      return;
    }

    if (weightNum < 5 || weightNum > 100) {
      Alert.alert('Error', 'Please enter a valid weight');
      return;
    }

    try {
      const hydrationGoal = calculateHydrationGoal(ageNum, weightNum);
      
      const childData = {
        name: childName,
        age: ageNum,
        weight: weightNum,
        hydrationGoal,
      };
      
      await AsyncStorage.setItem('child_data', JSON.stringify(childData));
      await AsyncStorage.setItem('is_logged_in', 'true');
      
      // Initialize daily log
      const today = new Date().toDateString();
      const dailyLog = {
        date: today,
        intake: 0,
        logs: [],
        goal: hydrationGoal,
      };
      await AsyncStorage.setItem('daily_log', JSON.stringify(dailyLog));
      
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  return (
    <LinearGradient
      colors={['#FFB6C1', '#FF69B4', '#FF1493']}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Baby size={50} color="#FFFFFF" />
          <Text style={styles.title}>Tell us about your child</Text>
          <Text style={styles.subtitle}>We'll personalize their hydration goals</Text>
        </View>

        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://images.pexels.com/photos/1086947/pexels-photo-1086947.jpeg?auto=compress&cs=tinysrgb&w=300' }}
            style={styles.childImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Baby size={20} color="#FF1493" />
            <TextInput
              style={styles.input}
              placeholder="Child's Name"
              value={childName}
              onChangeText={setChildName}
            />
          </View>

          <View style={styles.inputContainer}>
            <Calendar size={20} color="#FF1493" />
            <TextInput
              style={styles.input}
              placeholder="Age (1-16 years)"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputContainer}>
            <Scale size={20} color="#FF1493" />
            <TextInput
              style={styles.input}
              placeholder="Weight (kg)"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSaveDetails}>
            <LinearGradient
              colors={['#32CD32', '#228B22']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>Start Journey!</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 50,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 8,
    opacity: 0.8,
    textAlign: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  childImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 20,
  },
  buttonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});