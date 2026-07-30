import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@fitness_tracker_activities';

// Daily goals used to calculate progress bar percentages
const DAILY_GOALS = {
  steps: 10000,
  calories: 500,
  workoutMinutes: 60,
};

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export default function App() {
  const [activities, setActivities] = useState([]);
  const [exerciseType, setExerciseType] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [steps, setSteps] = useState('');

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setActivities(JSON.parse(stored));
      }
    } catch (e) {
      console.log('Error loading activities', e);
    }
  };

  const saveActivities = async (updated) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setActivities(updated);
    } catch (e) {
      console.log('Error saving activities', e);
    }
  };

  const handleAddActivity = () => {
    if (!exerciseType.trim()) {
      Alert.alert('Missing info', 'Please enter an exercise/workout type.');
      return;
    }
    const newActivity = {
      id: Date.now().toString(),
      date: getTodayDateString(),
      type: exerciseType.trim(),
      duration: parseInt(duration, 10) || 0,
      calories: parseInt(calories, 10) || 0,
      steps: parseInt(steps, 10) || 0,
    };
    const updated = [newActivity, ...activities];
    saveActivities(updated);
    setExerciseType('');
    setDuration('');
    setCalories('');
    setSteps('');
  };

  const handleDeleteActivity = (id) => {
    const updated = activities.filter((a) => a.id !== id);
    saveActivities(updated);
  };

  // ----- Summary calculations -----
  const today = getTodayDateString();
  const todaysActivities = activities.filter((a) => a.date === today);

  const todaysTotals = todaysActivities.reduce(
    (acc, a) => {
      acc.steps += a.steps;
      acc.calories += a.calories;
      acc.duration += a.duration;
      return acc;
    },
    { steps: 0, calories: 0, duration: 0 }
  );

  const last7Days = getLastNDays(7);
  const weeklyData = last7Days.map((day) => {
    const dayActivities = activities.filter((a) => a.date === day);
    const totalCalories = dayActivities.reduce((sum, a) => sum + a.calories, 0);
    return { day, totalCalories };
  });
  const maxWeeklyCalories = Math.max(...weeklyData.map((d) => d.totalCalories), 1);

  const ProgressBar = ({ label, value, goal, color }) => {
    const pct = Math.min((value / goal) * 100, 100);
    return (
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>
          {label}: {value} / {goal}
        </Text>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${pct}%`, backgroundColor: color },
            ]}
          />
        </View>
      </View>
    );
  };

  const renderActivity = ({ item }) => (
    <View style={styles.activityCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.activityType}>{item.type}</Text>
        <Text style={styles.activityDetails}>
          {item.duration} min · {item.calories} cal
          {item.steps ? ` · ${item.steps} steps` : ''}
        </Text>
        <Text style={styles.activityDate}>{item.date}</Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDeleteActivity(item.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <StatusBar style="auto" />
        <Text style={styles.header}>🏋️ Fitness Tracker</Text>

        {/* Dashboard / Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Progress</Text>
          <ProgressBar
            label="Steps"
            value={todaysTotals.steps}
            goal={DAILY_GOALS.steps}
            color="#4CAF50"
          />
          <ProgressBar
            label="Calories Burned"
            value={todaysTotals.calories}
            goal={DAILY_GOALS.calories}
            color="#FF9800"
          />
          <ProgressBar
            label="Workout Minutes"
            value={todaysTotals.duration}
            goal={DAILY_GOALS.workoutMinutes}
            color="#2196F3"
          />
        </View>

        {/* Weekly chart (simple bars) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Calories</Text>
          <View style={styles.weeklyChart}>
            {weeklyData.map((d) => (
              <View key={d.day} style={styles.weeklyBarWrapper}>
                <View
                  style={[
                    styles.weeklyBar,
                    {
                      height: `${(d.totalCalories / maxWeeklyCalories) * 100}%`,
                    },
                  ]}
                />
                <Text style={styles.weeklyBarLabel}>
                  {d.day.slice(5)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Add Activity Form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Log New Activity</Text>
          <TextInput
            style={styles.input}
            placeholder="Exercise type (e.g. Running)"
            value={exerciseType}
            onChangeText={setExerciseType}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.smallInput]}
              placeholder="Minutes"
              keyboardType="numeric"
              value={duration}
              onChangeText={setDuration}
            />
            <TextInput
              style={[styles.input, styles.smallInput]}
              placeholder="Calories"
              keyboardType="numeric"
              value={calories}
              onChangeText={setCalories}
            />
            <TextInput
              style={[styles.input, styles.smallInput]}
              placeholder="Steps"
              keyboardType="numeric"
              value={steps}
              onChangeText={setSteps}
            />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddActivity}>
            <Text style={styles.addButtonText}>+ Add Activity</Text>
          </TouchableOpacity>
        </View>

        {/* Activity List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Activities</Text>
          {activities.length === 0 ? (
            <Text style={styles.emptyText}>No activities logged yet.</Text>
          ) : (
            <FlatList
              data={activities}
              keyExtractor={(item) => item.id}
              renderItem={renderActivity}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 16,
    paddingTop: 60,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  progressRow: {
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 6,
  },
  progressBarBackground: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  weeklyChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    justifyContent: 'space-between',
  },
  weeklyBarWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  weeklyBar: {
    width: 18,
    backgroundColor: '#FF9800',
    borderRadius: 4,
    minHeight: 2,
  },
  weeklyBarLabel: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    fontSize: 14,
    backgroundColor: '#FAFAFA',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  smallInput: {
    flex: 1,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  activityType: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  activityDetails: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  activityDate: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#E53935',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    paddingVertical: 10,
  },
});
