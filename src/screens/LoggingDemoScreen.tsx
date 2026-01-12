// @ts-nocheck
// Example screen demonstrating logging capabilities
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { LoggedButton } from '@/src/components/LoggedButton';
import { useComponentLogger } from '@/src/utils/withLogging';
import { apiClient } from '@/src/api/base/client';
import { ENDPOINTS } from '@/src/api/config';

const LoggingDemoScreen: React.FC = () => {
  const { logEvent } = useComponentLogger('LoggingDemoScreen');
  const [isLoading, setIsLoading] = useState(false);

  // Example API call with logging
  const makeApiCall = async () => {
    setIsLoading(true);
    try {
      // This API call will be automatically logged thanks to our enhanced client
      const response = await apiClient.get('/health', {}, 'LoggingDemoScreen');
      logEvent('api_call_success', { response });
      Alert.alert('Success', 'API call completed successfully!');
    } catch (error) {
      logEvent('api_call_error', { error: error.message });
      Alert.alert('Error', `API call failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Example button press logging
  const handleDemoButton = () => {
    logEvent('demo_button_pressed', { 
      timestamp: new Date().toISOString(),
      additionalData: 'some extra info'
    });
    Alert.alert('Button Pressed', 'This button press was logged!');
  };

  // Example user interaction logging
  const handleUserAction = () => {
    logEvent('custom_user_action', {
      action: 'special_action_performed',
      details: 'User performed a special action'
    });
    Alert.alert('Action Performed', 'Custom user action was logged!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Logging Demo Screen</Text>
      
      <Text style={styles.subtitle}>All interactions are being logged!</Text>
      
      <LoggedButton
        logName="Demo Button"
        logComponent="LoggingDemoScreen"
        logData={{ purpose: 'demonstration' }}
        onPress={handleDemoButton}
        disabled={isLoading}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Log Button Press</Text>
      </LoggedButton>
      
      <LoggedButton
        logName="API Call Button"
        logComponent="LoggingDemoScreen"
        logData={{ type: 'api_call' }}
        onPress={makeApiCall}
        disabled={isLoading}
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Loading...' : 'Make API Call'}
        </Text>
      </LoggedButton>
      
      <LoggedButton
        logName="Custom Action Button"
        logComponent="LoggingDemoScreen"
        logData={{ action: 'custom' }}
        onPress={handleUserAction}
        disabled={isLoading}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Log Custom Action</Text>
      </LoggedButton>
      
      <Text style={styles.infoText}>
        Check the debug log screen to see all logged events!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    color: '#666',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 10,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoText: {
    marginTop: 30,
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});

export default LoggingDemoScreen;