// LibraryScreen.js
import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';

const LibraryScreen = ({ navigation }) => {
  const libraryData = [
    { id: '1', title: 'Book 1' },
    { id: '2', title: 'Book 2' },
    { id: '3', title: 'Book 3' },
    { id: '4', title: 'Book 4' },
    { id: '5', title: 'Book 5' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Library</Text>
      <FlatList
        data={libraryData}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => alert(`Opening ${item.title}`)}>
            <Text style={styles.itemText}>{item.title}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={item => item.id}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  item: {
    padding: 15,
    backgroundColor: '#ffffff',
    borderRadius: 5,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  itemText: {
    fontSize: 18,
  },
});

export default LibraryScreen;
