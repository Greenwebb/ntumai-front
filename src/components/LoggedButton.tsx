// @ts-nocheck
// Enhanced Button component with logging
import React, { ComponentProps } from 'react';
import { TouchableOpacity, TouchableHighlight, TouchableNativeFeedback, Platform, View } from 'react-native';
import { logger } from '@/src/utils/logger';

// Define the props for our logged button
type LoggedButtonProps = {
  logName?: string; // Name to identify the button in logs
  logComponent?: string; // Component name for context
  logData?: any; // Additional data to log
  onPress?: (event: any) => void; // Original onPress
  children: React.ReactNode;
  touchableType?: 'opacity' | 'highlight' | 'native'; // Type of touchable component
} & ComponentProps<typeof TouchableOpacity>;

// Default touchable type based on platform
const getDefaultTouchableType = () => {
  return Platform.OS === 'android' ? 'native' : 'opacity';
};

export const LoggedButton: React.FC<LoggedButtonProps> = ({
  logName = 'Unknown Button',
  logComponent = 'Unknown Component',
  logData,
  onPress,
  children,
  touchableType = getDefaultTouchableType(),
  ...touchableProps
}) => {
  // Log the button press
  const handlePress = (event: any) => {
    logger.logButtonPress(logName, logComponent, {
      component: logComponent,
      buttonName: logName,
      ...logData,
    });

    // Call the original onPress if provided
    if (onPress) {
      onPress(event);
    }
  };

  // Render the appropriate touchable component based on type
  switch (touchableType) {
    case 'highlight':
      return (
        <TouchableHighlight
          {...(touchableProps as ComponentProps<typeof TouchableHighlight>)}
          onPress={handlePress}
        >
          <View>{children}</View>
        </TouchableHighlight>
      );
    case 'native':
      return (
        <TouchableNativeFeedback
          {...touchableProps}
          onPress={handlePress}
        >
          <View>{children}</View>
        </TouchableNativeFeedback>
      );
    case 'opacity':
    default:
      return (
        <TouchableOpacity
          {...touchableProps}
          onPress={handlePress}
        >
          {children}
        </TouchableOpacity>
      );
  }
};

// Shortcut components for common button types
export const LoggedTouchableOpacity: React.FC<Omit<LoggedButtonProps, 'touchableType'>> = (props) => (
  <LoggedButton touchableType="opacity" {...props} />
);

export const LoggedTouchableHighlight: React.FC<Omit<LoggedButtonProps, 'touchableType'>> = (props) => (
  <LoggedButton touchableType="highlight" {...props} />
);

export const LoggedTouchableNativeFeedback: React.FC<Omit<LoggedButtonProps, 'touchableType'>> = (props) => (
  <LoggedButton touchableType="native" {...props} />
);