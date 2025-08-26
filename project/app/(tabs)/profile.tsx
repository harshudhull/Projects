import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, TextInput, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, CreditCard as Edit, LogOut, Settings, Baby, Scale, Calendar } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

interface UserData {
  name: string;
  email: string;
}

interface ChildData {
  name: string;
  age: number;
  weight: number;
  hydrationGoal: number;
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [childData, setChildData] = useState<ChildData | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editType, setEditType] = useState<'parent' | 'child'>('parent');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    childName: '',
    age: '',
    weight: '',
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const userDataStr = await AsyncStorage.getItem('user_data');
      const childDataStr = await AsyncStorage.getItem('child_data');
      
      if (userDataStr) {
        const user = JSON.parse(userDataStr);
        setUserData(user);
        setFormData(prev => ({ ...prev, name: user.name, email: user.email }));
      }
      
      if (childDataStr) {
        const child = JSON.parse(childDataStr);
        setChildData(child);
        setFormData(prev => ({ 
          ...prev, 
          childName: child.name, 
          age: child.age.toString(), 
          weight: child.weight.toString() 
        }));
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('is_logged_in');
              router.replace('/');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          }
        }
      ]
    );
  };

  const calculateHydrationGoal = (age: number, weight: number) => {
    let baseAmount = 0;
    
    if (age <= 3) {
      baseAmount = 1000;
    } else if (age <= 8) {
      baseAmount = 1200;
    } else if (age <= 13) {
      baseAmount = 1500;
    } else {
      baseAmount = 1800;
    }
    
    if (weight > 20) {
      baseAmount += (weight - 20) * 100;
    }
    
    return Math.max(1000, Math.min(2500, baseAmount));
  };

  const handleSaveProfile = async () => {
    try {
      if (editType === 'parent') {
        if (!formData.name || !formData.email) {
          Alert.alert('Error', 'Please fill in all fields');
          return;
        }
        
        const updatedUserData = {
          ...userData,
          name: formData.name,
          email: formData.email,
        };
        
        await AsyncStorage.setItem('user_data', JSON.stringify(updatedUserData));
        setUserData(updatedUserData);
      } else {
        if (!formData.childName || !formData.age || !formData.weight) {
          Alert.alert('Error', 'Please fill in all fields');
          return;
        }
        
        const ageNum = parseInt(formData.age);
        const weightNum = parseFloat(formData.weight);
        
        if (ageNum < 1 || ageNum > 16) {
          Alert.alert('Error', 'Age must be between 1 and 16 years');
          return;
        }
        
        if (weightNum < 5 || weightNum > 100) {
          Alert.alert('Error', 'Please enter a valid weight');
          return;
        }
        
        const hydrationGoal = calculateHydrationGoal(ageNum, weightNum);
        
        const updatedChildData = {
          name: formData.childName,
          age: ageNum,
          weight: weightNum,
          hydrationGoal,
        };
        
        await AsyncStorage.setItem('child_data', JSON.stringify(updatedChildData));
        setChildData(updatedChildData);
        
        // Update daily log goal
        const dailyLogStr = await AsyncStorage.getItem('daily_log');
        if (dailyLogStr) {
          const dailyLog = JSON.parse(dailyLogStr);
          dailyLog.goal = hydrationGoal;
          await AsyncStorage.setItem('daily_log', JSON.stringify(dailyLog));
        }
      }
      
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const openEditModal = (type: 'parent' | 'child') => {
    setEditType(type);
    setEditModalVisible(true);
  };

  return (
    <LinearGradient
      colors={['#E6E6FA', '#DDA0DD', '#BA55D3']}
      style={styles.container}
    >
      {/* Add top padding for navbar */}
      <View style={styles.topSpacer} />
      
      <View style={styles.header}>
        <User size={28} color="#2C3E50" />
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.content}>
        {/* Parent Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <User size={32} color="#FFFFFF" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userData?.name || 'Parent'}</Text>
              <Text style={styles.profileEmail}>{userData?.email || 'email@example.com'}</Text>
            </View>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => openEditModal('parent')}
            >
              <Edit size={20} color="#4682B4" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Child Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.childAvatarContainer}>
              <Baby size={32} color="#FFFFFF" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{childData?.name || 'Child'}</Text>
              <Text style={styles.profileDetails}>
                {childData?.age || 0} years old • {childData?.weight || 0} kg
              </Text>
              <Text style={styles.profileGoal}>
                Daily Goal: {childData?.hydrationGoal || 0}ml
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => openEditModal('child')}
            >
              <Edit size={20} color="#4682B4" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Fun Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://images.pexels.com/photos/1260968/pexels-photo-1260968.jpeg?auto=compress&cs=tinysrgb&w=200' }}
            style={styles.funImage}
            resizeMode="cover"
          />
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingsItem}>
            <Settings size={20} color="#4682B4" />
            <Text style={styles.settingsText}>App Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingsItem} onPress={handleLogout}>
            <LogOut size={20} color="#FF6B6B" />
            <Text style={[styles.settingsText, { color: '#FF6B6B' }]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Edit {editType === 'parent' ? 'Parent' : 'Child'} Profile
            </Text>
            
            {editType === 'parent' ? (
              <>
                <View style={styles.inputContainer}>
                  <User size={20} color="#4682B4" />
                  <TextInput
                    style={styles.input}
                    placeholder="Parent Name"
                    value={formData.name}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>✉️</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={formData.email}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                    keyboardType="email-address"
                  />
                </View>
              </>
            ) : (
              <>
                <View style={styles.inputContainer}>
                  <Baby size={20} color="#4682B4" />
                  <TextInput
                    style={styles.input}
                    placeholder="Child's Name"
                    value={formData.childName}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, childName: text }))}
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <Calendar size={20} color="#4682B4" />
                  <TextInput
                    style={styles.input}
                    placeholder="Age (1-16 years)"
                    value={formData.age}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, age: text }))}
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={styles.inputContainer}>
                  <Scale size={20} color="#4682B4" />
                  <TextInput
                    style={styles.input}
                    placeholder="Weight (kg)"
                    value={formData.weight}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, weight: text }))}
                    keyboardType="numeric"
                  />
                </View>
              </>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save</Text>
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
  profileCard: {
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4682B4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  childAvatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF69B4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
  },
  profileDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  profileGoal: {
    fontSize: 14,
    color: '#4682B4',
    fontWeight: '600',
  },
  editButton: {
    padding: 8,
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  funImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  settingsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16,
  },
  settingsText: {
    fontSize: 16,
    color: '#2C3E50',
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  inputIcon: {
    fontSize: 20,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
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
  saveButton: {
    backgroundColor: '#4682B4',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});