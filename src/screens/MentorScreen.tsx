import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
} from 'react-native';
import {
  Text,
  TextInput,
  IconButton,
  ActivityIndicator,
  Surface,
  Button,
  Chip,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useChallenge } from '../context/ChallengeContext';
import { COLORS } from '../theme';
import { UserProfile } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestedTask?: { title: string; description?: string };
}

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000' 
  : 'https://16d15051f4.preview.abacusai.app';

const CONVERSATION_KEY = 'mentor_conversation';
const USER_PROFILE_KEY = 'user_profile';

export const MentorScreen: React.FC = () => {
  const { challenge, getProgress, getStruggles, addMentorTask } = useChallenge();
  const [messages, setMessages] = useState<Message[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [savedConvo, savedProfile] = await Promise.all([
        AsyncStorage.getItem(CONVERSATION_KEY),
        AsyncStorage.getItem(USER_PROFILE_KEY),
      ]);
      if (savedConvo) setMessages(JSON.parse(savedConvo));
      if (savedProfile) setUserProfile(JSON.parse(savedProfile));
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setInitialLoading(false);
    }
  };

  const saveConversation = async (msgs: Message[]) => {
    try {
      const toSave = msgs.slice(-50);
      await AsyncStorage.setItem(CONVERSATION_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.error('Failed to save conversation', e);
    }
  };

  const updateUserProfile = async (newInsight: string, topic?: string) => {
    const profile: UserProfile = userProfile || {
      goals: [],
      commonTopics: [],
      moodEntries: [],
      mentorInsights: [],
    };
    
    if (newInsight && !profile.mentorInsights.includes(newInsight)) {
      profile.mentorInsights = [...profile.mentorInsights.slice(-20), newInsight];
    }
    if (topic && !profile.commonTopics.includes(topic)) {
      profile.commonTopics = [...profile.commonTopics.slice(-10), topic];
    }
    
    setUserProfile(profile);
    await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
  };

  const getChallengeContext = (): string => {
    if (!challenge?.active) return 'No active challenge.';
    
    const progress = getProgress();
    const struggles = getStruggles();
    const modeLabel = challenge.config.mode === 'relentless' ? 'Relentless Mode' : 'Relentless Lite';
    
    let context = `Challenge: ${modeLabel}, Day ${progress.currentDay}/${progress.totalDays}. Streak: ${progress.streak} days. Progress: ${progress.percentage}%.`;
    
    if (struggles.missedTasks.length > 0) {
      const struggleList = struggles.missedTasks.map(t => `${t.title} (missed ${t.count}x)`).join(', ');
      context += ` Common struggles: ${struggleList}.`;
    }
    if (struggles.incompleteDays > 0) {
      context += ` Incomplete days: ${struggles.incompleteDays}.`;
    }
    
    return context;
  };

  const getPersonalizationContext = (): string => {
    if (!userProfile) return '';
    
    let context = '';
    if (userProfile.mentorInsights.length > 0) {
      context += `Previous insights about user: ${userProfile.mentorInsights.slice(-5).join('; ')}.`;
    }
    if (userProfile.commonTopics.length > 0) {
      context += ` Topics they discuss: ${userProfile.commonTopics.join(', ')}.`;
    }
    if (userProfile.goals.length > 0) {
      context += ` Their goals: ${userProfile.goals.join(', ')}.`;
    }
    return context;
  };

  const handleAddTask = async (task: { title: string; description?: string }) => {
    await addMentorTask(task.title, task.description);
    Alert.alert('Task Added', `"${task.title}" has been added to today's checklist.`);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    
    Keyboard.dismiss();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    
    try {
      const conversationHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));
      
      const response = await fetch(`${API_BASE_URL}/mentor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          conversationHistory,
          challengeContext: getChallengeContext(),
          personalizationContext: getPersonalizationContext(),
        }),
      });
      
      if (!response.ok) throw new Error('Failed to get response');
      
      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: Date.now(),
        suggestedTask: data.suggestedTask,
      };
      
      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      saveConversation(finalMessages);
      
      // Update personalization
      if (data.insight) {
        updateUserProfile(data.insight, data.topic);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: Date.now(),
      };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageRow, isUser && styles.userMessageRow]}>
        {!isUser && (
          <View style={[styles.avatar, { backgroundColor: COLORS.burntOrange }]}>
            <MaterialCommunityIcons name="account-heart" size={20} color="#fff" />
          </View>
        )}
        <View style={styles.messageContent}>
          <Surface
            style={[
              styles.messageBubble,
              isUser
                ? { backgroundColor: COLORS.burntOrange }
                : { backgroundColor: '#F0F0F0' },
            ]}
            elevation={1}
          >
            <Text style={[styles.messageText, isUser && { color: '#fff' }]}>
              {item.content}
            </Text>
          </Surface>
          {item.suggestedTask && (
            <View style={styles.taskSuggestion}>
              <Chip icon="plus-circle" onPress={() => handleAddTask(item.suggestedTask!)}>
                Add: {item.suggestedTask.title}
              </Chip>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" style={{ flex: 1 }} color={COLORS.burntOrange} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="account-heart" size={28} color={COLORS.burntOrange} />
        <View style={styles.headerText}>
          <Text variant="titleLarge" style={styles.headerTitle}>Relentless Mentor</Text>
          <Text variant="bodySmall" style={styles.headerSubtitle}>Your AI-powered guide</Text>
        </View>
      </View>
      
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="chat-processing" size={64} color={COLORS.burntOrange} />
            <Text variant="titleMedium" style={styles.emptyTitle}>Meet your Relentless Mentor</Text>
            <Text variant="bodyMedium" style={styles.emptyText}>
              Stuck, stressed, or unsure what to do next? Open the Mentor, talk it through, and leave with one small step forward.
            </Text>
            <View style={styles.useCases}>
              <Chip style={styles.useCase} textStyle={styles.useCaseText}>Career growth</Chip>
              <Chip style={styles.useCase} textStyle={styles.useCaseText}>Emotional support</Chip>
              <Chip style={styles.useCase} textStyle={styles.useCaseText}>Habit building</Chip>
              <Chip style={styles.useCase} textStyle={styles.useCaseText}>Decision making</Chip>
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            onLayout={() => flatListRef.current?.scrollToEnd()}
          />
        )}
        
        <View style={styles.inputContainer}>
          <TextInput
            mode="outlined"
            placeholder="What's on your mind?"
            value={input}
            onChangeText={setInput}
            style={styles.input}
            multiline
            maxLength={1000}
            disabled={loading}
            outlineColor="#ddd"
            activeOutlineColor={COLORS.burntOrange}
            right={loading ? <TextInput.Icon icon={() => <ActivityIndicator size={20} color={COLORS.burntOrange} />} /> : undefined}
          />
          <IconButton
            icon="send"
            mode="contained"
            size={24}
            onPress={sendMessage}
            disabled={!input.trim() || loading}
            style={styles.sendButton}
            containerColor={COLORS.burntOrange}
            iconColor="#fff"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  headerText: {
    marginLeft: 12,
  },
  headerTitle: {
    fontWeight: '600',
    color: COLORS.darkGrey,
  },
  headerSubtitle: {
    color: '#888',
  },
  chatContainer: {
    flex: 1,
  },
  messageList: {
    padding: 16,
    paddingBottom: 8,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageContent: {
    maxWidth: '75%',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  taskSuggestion: {
    marginTop: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    marginTop: 16,
    fontWeight: '600',
    color: COLORS.darkGrey,
  },
  emptyText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#666',
    lineHeight: 22,
  },
  useCases: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  useCase: {
    backgroundColor: '#FFF5EE',
  },
  useCaseText: {
    color: COLORS.burntOrange,
    fontSize: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: '#fff',
  },
  sendButton: {
    marginLeft: 8,
    marginBottom: 4,
  },
});
