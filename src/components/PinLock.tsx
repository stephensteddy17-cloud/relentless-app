import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, useTheme, IconButton } from 'react-native-paper';

interface PinLockProps {
  onSuccess: () => void;
  correctPin: string;
  title?: string;
}

export const PinLock: React.FC<PinLockProps> = ({ onSuccess, correctPin, title = 'Enter PIN' }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const theme = useTheme();

  const handlePress = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError(false);
      
      if (newPin.length === 4) {
        if (newPin === correctPin) {
          onSuccess();
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 500);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {[0, 1, 2, 3].map(i => (
        <View
          key={i}
          style={[
            styles.dot,
            { backgroundColor: i < pin.length ? (error ? theme.colors.error : theme.colors.primary) : theme.colors.surfaceVariant },
          ]}
        />
      ))}
    </View>
  );

  const renderKeypad = () => {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
    return (
      <View style={styles.keypad}>
        {keys.map((key, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.key,
              { backgroundColor: pressed && key ? theme.colors.surfaceVariant : 'transparent' },
            ]}
            onPress={() => {
              if (key === 'del') handleDelete();
              else if (key) handlePress(key);
            }}
            disabled={!key}
            accessibilityLabel={key === 'del' ? 'Delete' : key}
          >
            {key === 'del' ? (
              <IconButton icon="backspace-outline" size={24} />
            ) : (
              <Text variant="headlineMedium">{key}</Text>
            )}
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineSmall" style={styles.title}>{title}</Text>
      {error && <Text style={[styles.errorText, { color: theme.colors.error }]}>Incorrect PIN</Text>}
      {renderDots()}
      {renderKeypad()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    marginBottom: 8,
  },
  errorText: {
    marginBottom: 8,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginVertical: 32,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginHorizontal: 8,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 240,
    justifyContent: 'center',
  },
  key: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 35,
    margin: 5,
  },
});