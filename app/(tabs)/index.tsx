import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Clipboard,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/contexts/AppContext';
import { useTextGeneration } from '@fastshot/ai';
import * as Haptics from 'expo-haptics';
import {
  Chat,
  Message,
  saveChat,
  generateChatTitle,
  getChats,
} from '@/utils/storage';

// Streaming Text Component
const StreamingText: React.FC<{ text: string; isComplete: boolean }> = ({
  text,
  isComplete,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const { theme } = useApp();

  useEffect(() => {
    if (isComplete) {
      setDisplayedText(text);
      return;
    }

    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [text, isComplete]);

  return (
    <Text style={[styles.messageText, { color: theme.aiText }]}>
      {displayedText}
      {!isComplete && <Text style={styles.cursor}>▊</Text>}
    </Text>
  );
};

// Message Bubble Component
const MessageBubble: React.FC<{
  message: Message;
  onCopy: () => void;
  onRegenerate: () => void;
  isStreaming?: boolean;
}> = ({ message, onCopy, onRegenerate, isStreaming = false }) => {
  const { theme } = useApp();
  const isUser = message.role === 'user';

  return (
    <View
      style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}
    >
      {!isUser && (
        <Text style={[styles.aiLabel, { color: theme.textSecondary }]}>
          Newell AI
        </Text>
      )}
      <View
        style={[
          styles.messageBubble,
          isUser
            ? { backgroundColor: theme.userBubble }
            : { backgroundColor: theme.aiBubble },
        ]}
      >
        {isStreaming ? (
          <StreamingText text={message.content} isComplete={false} />
        ) : (
          <Text
            style={[
              styles.messageText,
              { color: isUser ? theme.text : theme.aiText },
            ]}
          >
            {message.content}
          </Text>
        )}
      </View>
      {!isUser && !isStreaming && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={onCopy}>
            <Ionicons name="copy-outline" size={16} color={theme.iconSecondary} />
            <Text style={[styles.actionText, { color: theme.textSecondary }]}>
              Copy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={onRegenerate}>
            <Ionicons name="refresh-outline" size={16} color={theme.iconSecondary} />
            <Text style={[styles.actionText, { color: theme.textSecondary }]}>
              Regenerate
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

// Thinking Indicator
const ThinkingIndicator: React.FC = () => {
  const { theme } = useApp();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  return (
    <View style={styles.thinkingContainer}>
      <Animated.View style={[styles.thinkingDot, { transform: [{ scale: pulse }] }]}>
        <View style={[styles.dot, { backgroundColor: theme.primary }]} />
      </Animated.View>
      <Text style={[styles.thinkingText, { color: theme.textSecondary }]}>
        AI is thinking...
      </Text>
    </View>
  );
};

export default function ChatScreen() {
  const { theme, currentChatId, setCurrentChatId, settings } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const { generateText, isLoading } = useTextGeneration();

  // Load chat on mount
  useEffect(() => {
    if (currentChatId) {
      loadChat(currentChatId);
    }
  }, [currentChatId]);

  const loadChat = async (chatId: string) => {
    const chats = await getChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setMessages(chat.messages);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Get system prompt based on personality
    const systemPrompt =
      settings.aiPersonality === 'concise'
        ? 'You are a concise AI assistant. Provide brief, to-the-point answers.'
        : 'You are a detailed AI assistant. Provide comprehensive, thorough answers with examples when appropriate.';

    try {
      // Create AI message placeholder
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      setIsStreaming(true);
      setMessages([...newMessages, aiMessage]);

      // Generate AI response with system prompt prepended
      const fullPrompt = `${systemPrompt}\n\nUser: ${inputText.trim()}\n\nAssistant:`;
      const response = await generateText(fullPrompt);

      // Update with complete response
      aiMessage.content = response ?? 'Sorry, I could not generate a response.';
      setIsStreaming(false);
      setMessages([...newMessages, aiMessage]);

      // Save chat
      await saveCurrentChat([...newMessages, aiMessage], userMessage.content);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setIsStreaming(false);
      Alert.alert('Error', 'Failed to get AI response. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const saveCurrentChat = async (msgs: Message[], firstMessage?: string) => {
    let chatId = currentChatId;

    if (!chatId) {
      chatId = Date.now().toString();
      setCurrentChatId(chatId);
    }

    const chats = await getChats();
    const existingChat = chats.find(c => c.id === chatId);

    const chat: Chat = {
      id: chatId,
      title: existingChat?.title || generateChatTitle(firstMessage || msgs[0]?.content || 'New Chat'),
      messages: msgs,
      createdAt: existingChat?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    await saveChat(chat);
  };

  const handleCopy = (content: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Clipboard.setString(content);
    Alert.alert('Copied', 'Message copied to clipboard');
  };

  const handleRegenerate = async () => {
    if (messages.length < 2) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Find the last user message
    const lastUserMessageIndex = messages.findLastIndex(m => m.role === 'user');
    if (lastUserMessageIndex === -1) return;

    const lastUserMessage = messages[lastUserMessageIndex];

    // Remove messages after the last user message
    const newMessages = messages.slice(0, lastUserMessageIndex + 1);
    setMessages(newMessages);

    // Regenerate response
    const systemPrompt =
      settings.aiPersonality === 'concise'
        ? 'You are a concise AI assistant. Provide brief, to-the-point answers.'
        : 'You are a detailed AI assistant. Provide comprehensive, thorough answers with examples when appropriate.';

    try {
      const aiMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      setIsStreaming(true);
      setMessages([...newMessages, aiMessage]);

      const fullPrompt = `${systemPrompt}\n\nUser: ${lastUserMessage.content}\n\nAssistant:`;
      const response = await generateText(fullPrompt);

      aiMessage.content = response ?? 'Sorry, I could not generate a response.';
      setIsStreaming(false);
      setMessages([...newMessages, aiMessage]);

      await saveCurrentChat([...newMessages, aiMessage]);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setIsStreaming(false);
      Alert.alert('Error', 'Failed to regenerate response. Please try again.');
    }
  };

  const handleNewChat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMessages([]);
    setCurrentChatId(null);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View style={styles.headerLeft}>
          <Ionicons name="menu" size={24} color={theme.icon} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>Chatgen</Text>
        </View>
        <TouchableOpacity style={styles.newChatButton} onPress={handleNewChat}>
          <Text style={[styles.newChatText, { color: theme.primary }]}>New Chat</Text>
          <Ionicons name="add-circle" size={20} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        renderItem={({ item, index }) => (
          <MessageBubble
            message={item}
            onCopy={() => handleCopy(item.content)}
            onRegenerate={handleRegenerate}
            isStreaming={isStreaming && index === messages.length - 1}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={80} color={theme.iconSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Start a conversation with Newell AI
            </Text>
          </View>
        }
        ListFooterComponent={isLoading && !isStreaming ? <ThinkingIndicator /> : null}
      />

      {/* Input Bar */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground }]}>
            <TextInput
              style={[styles.input, { color: theme.inputText }]}
              placeholder="Message Newell AI..."
              placeholderTextColor={theme.placeholder}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={2000}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                { backgroundColor: inputText.trim() ? theme.primary : theme.border },
              ]}
              onPress={handleSend}
              disabled={!inputText.trim() || isLoading}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newChatText: {
    fontSize: 15,
    fontWeight: '500',
  },
  messagesList: {
    padding: 16,
    flexGrow: 1,
  },
  messageContainer: {
    marginBottom: 20,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiMessageContainer: {
    alignItems: 'flex-start',
  },
  aiLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
    marginLeft: 4,
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  cursor: {
    opacity: 0.8,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 8,
    marginLeft: 4,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  thinkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  thinkingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  thinkingText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 17,
    marginTop: 16,
    textAlign: 'center',
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
