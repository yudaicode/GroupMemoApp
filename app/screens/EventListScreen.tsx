import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Event } from '../types';
import { Swipeable } from 'react-native-gesture-handler';

interface Props {
  navigation: any;
}

export default function EventListScreen({ navigation }: Props) {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadEvents();
    });
    return unsubscribe;
  }, [navigation]);

  const loadEvents = async () => {
    try {
      const storedEvents = await AsyncStorage.getItem('events');
      if (storedEvents) {
        setEvents(JSON.parse(storedEvents));
      }
    } catch (error) {
      Alert.alert('エラー', 'データの読み込みに失敗しました');
    }
  };

  const deleteEvent = async (eventId: string) => {
    try {
      const updatedEvents = events.filter((e) => e.id !== eventId);
      await AsyncStorage.setItem('events', JSON.stringify(updatedEvents));
      setEvents(updatedEvents);
    } catch (error) {
      Alert.alert('エラー', 'イベントの削除に失敗しました');
    }
  };

  const renderRightActions = (eventId: string) => {
    return (
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteEvent(eventId)}
      >
        <Text style={styles.deleteButtonText}>🗑️</Text>
      </TouchableOpacity>
    );
  };

  const renderEventItem = ({ item }: { item: Event }) => (
    <Swipeable
      renderRightActions={() => renderRightActions(item.id)}
    >
      <View style={styles.swipeableContent}>
        <TouchableOpacity
          style={styles.eventCard}
          onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
          activeOpacity={0.7}
        >
          <Text style={styles.eventName}>{item.name}</Text>
          <Text style={styles.eventInfo}>
            支払い項目: {item.payments.length}件
          </Text>
        </TouchableOpacity>
      </View>
    </Swipeable>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#ffffff', '#f8f9fa']}
        style={styles.header}
      >
        <Text style={styles.title}>イベント一覧</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CreateEvent')}
        >
          <LinearGradient
            colors={['#0ea5e9', '#0284c7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>+ 新規作成</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>

      {events.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>イベントがありません</Text>
          <Text style={styles.emptySubText}>
            「+ 新規作成」ボタンから作成してください
          </Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEventItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={true}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 28,
    paddingTop: 60,
    paddingBottom: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 20,
    letterSpacing: -1,
  },
  addButton: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  swipeableContent: {
    marginBottom: 20,
  },
  eventCard: {
    backgroundColor: '#ffffff',
    padding: 28,
    borderRadius: 20,
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  eventName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  eventInfo: {
    fontSize: 15,
    color: '#0ea5e9',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 22,
    color: '#94a3b8',
    marginBottom: 16,
    fontWeight: '700',
  },
  emptySubText: {
    fontSize: 16,
    color: '#cbd5e1',
    textAlign: 'center',
  },
  deleteButton: {
    backgroundColor: '#f43f5e',
    justifyContent: 'center',
    alignItems: 'center',
    width: 90,
    borderRadius: 20,
    marginLeft: 12,
  },
  deleteButtonText: {
    fontSize: 32,
  },
});
