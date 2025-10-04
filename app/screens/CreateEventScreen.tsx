import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Event } from '../types';

interface Props {
  navigation: any;
}

export default function CreateEventScreen({ navigation }: Props) {
  const [eventName, setEventName] = useState('');

  const handleCreateEvent = async () => {
    if (!eventName.trim()) {
      Alert.alert('エラー', 'イベント名を入力してください');
      return;
    }

    const newEvent: Event = {
      id: Date.now().toString(),
      name: eventName.trim(),
      members: [],
      payments: [],
      createdAt: Date.now(),
    };

    try {
      const storedEvents = await AsyncStorage.getItem('events');
      const events: Event[] = storedEvents ? JSON.parse(storedEvents) : [];
      events.unshift(newEvent);
      await AsyncStorage.setItem('events', JSON.stringify(events));

      navigation.replace('EventDetail', { eventId: newEvent.id });
    } catch (error) {
      Alert.alert('エラー', 'イベントの作成に失敗しました');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.spacer} />
          <Text style={styles.title}>新規イベント</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButtonContainer}>
            <Text style={styles.cancelButton}>キャンセル</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>イベント名</Text>
          <TextInput
            style={styles.input}
            placeholder="例: 沖縄旅行、忘年会"
            placeholderTextColor="#94a3b8"
            value={eventName}
            onChangeText={setEventName}
            autoFocus
          />

          <TouchableOpacity
            onPress={handleCreateEvent}
          >
            <LinearGradient
              colors={['#0ea5e9', '#0284c7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.createButton}
            >
              <Text style={styles.createButtonText}>作成</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 28,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e0f2fe',
  },
  cancelButtonContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cancelButton: {
    color: '#0ea5e9',
    fontSize: 17,
    fontWeight: '700',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: -0.5,
    flex: 1,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  form: {
    padding: 28,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0ea5e9',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#f0f9ff',
    padding: 20,
    borderRadius: 14,
    fontSize: 18,
    borderWidth: 1.5,
    borderColor: '#bae6fd',
    color: '#1a1a1a',
  },
  createButton: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 40,
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
