// @ts-nocheck
// Debug screen to view logs
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, FlatList } from 'react-native';
import { logger, LogEntry, LogLevel } from '@/src/utils/logger';
import { LoggedButton } from '@/src/components/LoggedButton';

const DebugLogScreen: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<LogLevel | 'all'>('all');

  // Load logs when component mounts
  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    const allLogs = logger.getLogs();
    setLogs(allLogs);
    setFilteredLogs(allLogs);
  };

  const refreshLogs = () => {
    loadLogs();
  };

  const clearLogs = () => {
    Alert.alert(
      'Clear Logs',
      'Are you sure you want to clear all logs?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await logger.clearLogs();
            loadLogs();
          }
        }
      ]
    );
  };

  const exportLogs = () => {
    const logsJson = logger.exportLogs();
    Alert.alert('Logs Exported', `Logs exported to clipboard:\n\n${logsJson}`);
    // In a real app, you might want to save this to a file or send it somewhere
  };

  const filterLogs = () => {
    let filtered = logs;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(log => log.category === selectedCategory);
    }

    if (selectedLevel !== 'all') {
      filtered = filtered.filter(log => log.level === selectedLevel);
    }

    setFilteredLogs(filtered);
  };

  useEffect(() => {
    filterLogs();
  }, [selectedCategory, selectedLevel, logs]);

  // Get unique categories for filter
  const categories = ['all', ...Array.from(new Set(logs.map(log => log.category)))];
  const levels = ['all', ...Object.values(LogLevel)];

  const renderLogItem = ({ item }: { item: LogEntry }) => {
    const getLevelColor = (level: LogLevel) => {
      switch (level) {
        case LogLevel.ERROR: return '#FF0000';
        case LogLevel.WARN: return '#FFA500';
        case LogLevel.INFO: return '#0000FF';
        case LogLevel.DEBUG: return '#008800';
        default: return '#000000';
      }
    };

    return (
      <View style={styles.logItem}>
        <View style={styles.header}>
          <Text style={[styles.level, { color: getLevelColor(item.level) }]}>
            {item.level}
          </Text>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        <Text style={styles.message}>{item.message}</Text>
        {item.data && (
          <Text style={styles.data}>
            {JSON.stringify(item.data, null, 2)}
          </Text>
        )}
        {item.component && (
          <Text style={styles.component}>
            Component: {item.component}
          </Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <View style={styles.buttonRow}>
          <LoggedButton 
            logName="Refresh Logs" 
            logComponent="DebugLogScreen"
            onPress={refreshLogs}
            style={styles.controlButton}
          >
            <Text style={styles.buttonText}>Refresh</Text>
          </LoggedButton>
          
          <LoggedButton 
            logName="Clear Logs" 
            logComponent="DebugLogScreen"
            onPress={clearLogs}
            style={[styles.controlButton, { backgroundColor: '#FF6B6B' }]}
          >
            <Text style={styles.buttonText}>Clear</Text>
          </LoggedButton>
          
          <LoggedButton 
            logName="Export Logs" 
            logComponent="DebugLogScreen"
            onPress={exportLogs}
            style={[styles.controlButton, { backgroundColor: '#4ECDC4' }]}
          >
            <Text style={styles.buttonText}>Export</Text>
          </LoggedButton>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.filterContainer}>
            <Text style={styles.filterLabel}>Category:</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
            >
              {categories.map(category => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.filterButton,
                    selectedCategory === category && styles.selectedFilterButton
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      selectedCategory === category && styles.selectedFilterButtonText
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterContainer}>
            <Text style={styles.filterLabel}>Level:</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
            >
              {levels.map(level => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.filterButton,
                    selectedLevel === level && styles.selectedFilterButton
                  ]}
                  onPress={() => setSelectedLevel(level)}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      selectedLevel === level && styles.selectedFilterButtonText
                    ]}
                  >
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </View>

      <FlatList
        data={filteredLogs}
        renderItem={renderLogItem}
        keyExtractor={(item) => item.id}
        style={styles.logList}
        inverted
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  controls: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  controlButton: {
    backgroundColor: '#007BFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    minWidth: 80,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  filterRow: {
    marginBottom: 10,
  },
  filterContainer: {
    marginBottom: 5,
  },
  filterLabel: {
    fontWeight: 'bold',
    marginBottom: 5,
    fontSize: 12,
  },
  filterScroll: {
    maxHeight: 40,
  },
  filterButton: {
    backgroundColor: '#E9ECEF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginRight: 5,
  },
  selectedFilterButton: {
    backgroundColor: '#007BFF',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#495057',
  },
  selectedFilterButtonText: {
    color: '#FFFFFF',
  },
  logList: {
    flex: 1,
  },
  logItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 10,
    marginVertical: 2,
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  level: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  category: {
    fontSize: 12,
    color: '#6C757D',
  },
  timestamp: {
    fontSize: 10,
    color: '#6C757D',
  },
  message: {
    fontSize: 14,
    marginBottom: 5,
  },
  data: {
    fontSize: 10,
    fontFamily: 'monospace',
    backgroundColor: '#F8F9FA',
    padding: 5,
    borderRadius: 3,
    color: '#6C757D',
    marginBottom: 5,
  },
  component: {
    fontSize: 10,
    color: '#6C757D',
    fontStyle: 'italic',
  },
});

export default DebugLogScreen;