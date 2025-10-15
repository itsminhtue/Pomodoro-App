import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { ThemedView } from '@/components/themed-view';

type SessionType = 'focus' | 'break';

export default function PomodoroScreen() {
  // State cho timer
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 phút mặc định
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionType, setSessionType] = useState<SessionType>('focus');
  
  // State cho tùy chỉnh thời gian
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [tempFocusDuration, setTempFocusDuration] = useState('25');
  const [tempBreakDuration, setTempBreakDuration] = useState('5');
  
  // State cho đếm Pomodoro
  const [pomodoroCount, setPomodoroCount] = useState(0);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Hàm định dạng thời gian mm:ss
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Hàm bắt đầu timer
  const startTimer = () => {
    setIsActive(true);
    setIsPaused(false);
  };

  // Hàm tạm dừng timer
  const pauseTimer = () => {
    setIsActive(false);
    setIsPaused(true);
  };

  // Hàm reset timer
  const resetTimer = () => {
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(sessionType === 'focus' ? focusDuration * 60 : breakDuration * 60);
  };

  // Hàm chuyển phiên
  const switchSession = () => {
    if (sessionType === 'focus') {
      setPomodoroCount(prev => prev + 1);
      setSessionType('break');
      setTimeLeft(breakDuration * 60);
    } else {
      setSessionType('focus');
      setTimeLeft(focusDuration * 60);
    }
    // Giữ timer tiếp tục chạy khi chuyển phiên
    setIsActive(true);
    setIsPaused(false);
  };

  // Hàm áp dụng thời gian tùy chỉnh
  const applyCustomTimes = () => {
    const newFocusTime = parseInt(tempFocusDuration);
    const newBreakTime = parseInt(tempBreakDuration);
    
    if (isNaN(newFocusTime) || isNaN(newBreakTime) || newFocusTime <= 0 || newBreakTime <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số phút hợp lệ (lớn hơn 0)');
      return;
    }
    
    setFocusDuration(newFocusTime);
    setBreakDuration(newBreakTime);
    
    // Reset timer với thời gian mới
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(sessionType === 'focus' ? newFocusTime * 60 : newBreakTime * 60);
    
    Alert.alert('Thành công', 'Đã áp dụng thời gian mới');
  };

  // useEffect cho countdown
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            // Khi hết thời gian, chuyển phiên tự động
            setTimeout(() => switchSession(), 0);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft]);

  // Màu sắc theo trạng thái
  const getSessionColor = () => {
    return sessionType === 'focus' ? '#E53E3E' : '#38A169';
  };

  const getSessionLabel = () => {
    return sessionType === 'focus' ? 'FOCUS TIME' : 'BREAK TIME';
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Pomodoro Timer</Text>
        <Text style={styles.pomodoroCount}>Pomodoros: {pomodoroCount}</Text>
      </View>

      {/* Session Status */}
      <View style={[styles.sessionContainer, { backgroundColor: getSessionColor() }]}>
        <Text style={styles.sessionLabel}>{getSessionLabel()}</Text>
      </View>

      {/* Timer Display */}
      <View style={styles.timerContainer}>
        <Text style={[styles.timerText, { color: getSessionColor() }]}>
          {formatTime(timeLeft)}
        </Text>
      </View>

      {/* Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.startButton]} 
          onPress={startTimer}
          disabled={isActive}
        >
          <Text style={styles.buttonText}>START</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.pauseButton]} 
          onPress={pauseTimer}
          disabled={!isActive}
        >
          <Text style={styles.buttonText}>PAUSE</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.resetButton]} 
          onPress={resetTimer}
        >
          <Text style={styles.buttonText}>RESET</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Duration Settings */}
      <View style={styles.settingsContainer}>
        <Text style={styles.settingsTitle}>Tùy chỉnh thời gian (phút)</Text>
        
        <View style={styles.inputRow}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Focus:</Text>
            <TextInput
              style={styles.input}
              value={tempFocusDuration}
              onChangeText={setTempFocusDuration}
              keyboardType="numeric"
              placeholder="25"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Break:</Text>
            <TextInput
              style={styles.input}
              value={tempBreakDuration}
              onChangeText={setTempBreakDuration}
              keyboardType="numeric"
              placeholder="5"
            />
          </View>
        </View>
        
        <TouchableOpacity 
          style={[styles.button, styles.applyButton]} 
          onPress={applyCustomTimes}
        >
          <Text style={styles.buttonText}>APPLY</Text>
        </TouchableOpacity>
      </View>

      {/* Current Settings Display */}
      <View style={styles.currentSettings}>
        <Text style={styles.currentSettingsText}>
          Current: Focus {focusDuration}min • Break {breakDuration}min
        </Text>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#F7FAFC',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 10,
  },
  pomodoroCount: {
    fontSize: 18,
    color: '#4A5568',
    fontWeight: '600',
  },
  sessionContainer: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  sessionLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 72,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#48BB78',
  },
  pauseButton: {
    backgroundColor: '#ED8936',
  },
  resetButton: {
    backgroundColor: '#E53E3E',
  },
  applyButton: {
    backgroundColor: '#4299E1',
    marginTop: 15,
    alignSelf: 'center',
    paddingHorizontal: 30,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  settingsContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 15,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  inputContainer: {
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    padding: 10,
    width: 80,
    textAlign: 'center',
    fontSize: 16,
    backgroundColor: '#F7FAFC',
  },
  currentSettings: {
    alignItems: 'center',
  },
  currentSettingsText: {
    fontSize: 14,
    color: '#718096',
    fontStyle: 'italic',
  },
});
