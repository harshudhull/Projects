import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Droplets, Heart } from 'lucide-react-native';

export default function WelcomeScreen() {
  return (
    <LinearGradient
      colors={['#87CEEB', '#4682B4', '#1E90FF']}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Droplets size={60} color="#FFFFFF" />
          <Text style={styles.title}>DrinkIt</Text>
          <Text style={styles.subtitle}>Keep your little ones hydrated!</Text>
          <Text style={styles.description}>
            Track your child's daily water intake and build healthy hydration habits together.
          </Text>
        </View>

        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&w=400' }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.bottom}>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => router.push('/auth')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#32CD32', '#228B22']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>Let's Go!</Text>
              <Heart size={24} color="#FFFFFF" />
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
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.9,
  },
  description: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
    opacity: 0.8,
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  heroImage: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  bottom: {
    alignItems: 'center',
    marginBottom: 40,
  },
  button: {
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 40,
    gap: 12,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});