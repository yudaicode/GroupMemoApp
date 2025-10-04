import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Event, Member, Payment } from '../types';
import { Swipeable } from 'react-native-gesture-handler';

interface Props {
  navigation: any;
  route: any;
}

export default function EventDetailScreen({ navigation, route }: Props) {
  const { eventId } = route.params;
  const [event, setEvent] = useState<Event | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentCategory, setPaymentCategory] = useState('');
  const [paymentMemberName, setPaymentMemberName] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    loadEvent();
  }, []);

  useEffect(() => {
    navigation.setOptions({ title: event?.name || 'イベント詳細' });
  }, [event]);

  const loadEvent = async () => {
    try {
      const storedEvents = await AsyncStorage.getItem('events');
      if (storedEvents) {
        const events: Event[] = JSON.parse(storedEvents);
        const foundEvent = events.find((e) => e.id === eventId);
        if (foundEvent) {
          setEvent(foundEvent);
        }
      }
    } catch (error) {
      Alert.alert('エラー', 'データの読み込みに失敗しました');
    }
  };

  const saveEvent = async (updatedEvent: Event) => {
    try {
      const storedEvents = await AsyncStorage.getItem('events');
      if (storedEvents) {
        const events: Event[] = JSON.parse(storedEvents);
        const index = events.findIndex((e) => e.id === eventId);
        if (index !== -1) {
          events[index] = updatedEvent;
          await AsyncStorage.setItem('events', JSON.stringify(events));
          setEvent(updatedEvent);
        }
      }
    } catch (error) {
      Alert.alert('エラー', 'データの保存に失敗しました');
    }
  };

  const handleAddPayment = () => {
    if (!paymentCategory.trim()) {
      Alert.alert('エラー', 'カテゴリを入力してください');
      return;
    }
    if (!paymentMemberName.trim()) {
      Alert.alert('エラー', 'メンバー名を入力してください');
      return;
    }
    if (!paymentAmount.trim() || isNaN(Number(paymentAmount))) {
      Alert.alert('エラー', '有効な金額を入力してください');
      return;
    }

    if (!event) return;

    const newPayment: Payment = {
      id: Date.now().toString(),
      category: paymentCategory.trim(),
      memberId: paymentMemberName.trim(),
      amount: Number(paymentAmount),
      isPaid: false,
    };

    const updatedEvent = {
      ...event,
      payments: [...event.payments, newPayment],
    };

    saveEvent(updatedEvent);
    setPaymentCategory('');
    setPaymentMemberName('');
    setPaymentAmount('');
    setShowPaymentModal(false);
  };

  const togglePaymentStatus = (paymentId: string) => {
    if (!event) return;

    const updatedPayments = event.payments.map((p) =>
      p.id === paymentId ? { ...p, isPaid: !p.isPaid } : p
    );

    saveEvent({ ...event, payments: updatedPayments });
  };

  const deletePayment = (paymentId: string) => {
    if (!event) return;

    const updatedPayments = event.payments.filter((p) => p.id !== paymentId);
    saveEvent({ ...event, payments: updatedPayments });
  };

  const renderRightActions = (paymentId: string) => {
    return (
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deletePayment(paymentId)}
      >
        <Text style={styles.deleteButtonText}>🗑️</Text>
      </TouchableOpacity>
    );
  };

  const getMemberName = (memberId: string) => {
    return memberId;
  };

  if (!event) {
    return (
      <View style={styles.container}>
        <Text>読み込み中...</Text>
      </View>
    );
  }

  const renderPaymentItem = ({ item }: { item: Payment }) => (
    <Swipeable
      renderRightActions={() => renderRightActions(item.id)}
    >
      <View style={styles.paymentRow}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => togglePaymentStatus(item.id)}
        >
          <Text style={styles.checkboxText}>
            {item.isPaid ? '✓' : ''}
          </Text>
        </TouchableOpacity>
        <View style={styles.paymentInfo}>
          <Text
            style={[
              styles.paymentCategory,
              item.isPaid && styles.paidText,
            ]}
          >
            {item.category}
          </Text>
          <Text
            style={[
              styles.paymentMember,
              item.isPaid && styles.paidText,
            ]}
          >
            {getMemberName(item.memberId)}
          </Text>
        </View>
        <Text
          style={[
            styles.paymentAmount,
            item.isPaid && styles.paidText,
          ]}
        >
          ¥{item.amount.toLocaleString()}
        </Text>
      </View>
    </Swipeable>
  );

  const renderHeader = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>支払い項目</Text>
        <TouchableOpacity
          onPress={() => setShowPaymentModal(true)}
        >
          <LinearGradient
            colors={['#0ea5e9', '#0284c7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>+ 追加</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>支払い項目がありません</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={event.payments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={true}
      />

      {/* 支払い追加モーダル */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>支払いを追加</Text>

            <Text style={styles.label}>カテゴリ</Text>
            <TextInput
              style={styles.input}
              placeholder="例: 食費、交通費"
              placeholderTextColor="#94a3b8"
              value={paymentCategory}
              onChangeText={setPaymentCategory}
            />

            <Text style={styles.label}>メンバー名</Text>
            <TextInput
              style={styles.input}
              placeholder="支払う人の名前"
              placeholderTextColor="#94a3b8"
              value={paymentMemberName}
              onChangeText={setPaymentMemberName}
            />

            <Text style={styles.label}>金額</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor="#94a3b8"
              value={paymentAmount}
              onChangeText={setPaymentAmount}
              keyboardType="numeric"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setPaymentCategory('');
                  setPaymentMemberName('');
                  setPaymentAmount('');
                  setShowPaymentModal(false);
                }}
              >
                <Text style={styles.cancelButtonText}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddPayment}
              >
                <Text style={styles.confirmButtonText}>追加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContent: {
    paddingBottom: 40,
  },
  section: {
    backgroundColor: '#ffffff',
    marginTop: 20,
    marginHorizontal: 16,
    padding: 28,
    borderRadius: 20,
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  addButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyContainer: {
    paddingVertical: 32,
    marginHorizontal: 16,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 16,
    textAlign: 'center',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderWidth: 3,
    borderColor: '#0ea5e9',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
    backgroundColor: '#f0f9ff',
  },
  checkboxText: {
    color: '#0ea5e9',
    fontSize: 20,
    fontWeight: 'bold',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentCategory: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  paymentMember: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '600',
  },
  paymentAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0ea5e9',
    letterSpacing: -0.5,
  },
  paidText: {
    textDecorationLine: 'line-through',
    color: '#cbd5e1',
  },
  deleteButton: {
    backgroundColor: '#f43f5e',
    justifyContent: 'center',
    alignItems: 'center',
    width: 90,
    borderRadius: 16,
    marginLeft: 12,
  },
  deleteButtonText: {
    fontSize: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 32,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 28,
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0ea5e9',
    marginTop: 18,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#f0f9ff',
    padding: 18,
    borderRadius: 14,
    fontSize: 17,
    borderWidth: 1.5,
    borderColor: '#bae6fd',
    color: '#1a1a1a',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 32,
  },
  modalButton: {
    flex: 1,
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cancelButtonText: {
    color: '#64748b',
    fontSize: 17,
    fontWeight: '700',
  },
  confirmButton: {
    backgroundColor: '#0ea5e9',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
});
