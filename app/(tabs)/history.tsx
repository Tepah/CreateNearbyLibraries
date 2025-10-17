import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import DatabaseService, { HistoryItem } from '../../services/DatabaseService';

export default function HistoryScreen() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const fetchHistory = useCallback(async () => {
        try {
            const historyData = await DatabaseService.getPlaceHistory();
            setHistory(historyData);
            console.log('History reloaded:', historyData.length, 'items');
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    }, []);

    // Reload data every time the tab comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchHistory();
        }, [fetchHistory])
    );

    // Pull-to-refresh functionality
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchHistory();
        setRefreshing(false);
    }, [fetchHistory]);


    return (
        <View style={Styles.container}>
            <ScrollView 
                style={{ flex: 1, width: '100%' }} 
                contentContainerStyle={{ alignItems: 'center', paddingBottom: 16 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#007AFF"
                    />
                }
            >
                {history.map(item => (
                    <View key={item.id} style={Styles.item}>
                        <View style={{ justifyContent: 'space-between', flexDirection: 'row' }}>
                            <View style={{ flex: 1, paddingRight: 40 }}>
                                <Text style={Styles.itemText}>
                                    {item.type === 'library' ? '📚' :
                                        item.type === 'cafe' ? '☕' :
                                            item.type === 'park' ? '🌳' :
                                                item.type === 'studySpace' ? '🎓' :
                                                    item.type === 'communitySpace' ? '🏢' : '❓'}
                                    {item.type}</Text>
                                <Text style={{ ...Styles.itemText, fontWeight: 'bold' }}>{item.name}</Text>
                                <Text style={Styles.addressText}>{item.address}</Text>
                            </View>
                            <View style={{ position: 'absolute', right: 16, alignItems: 'flex-end' }}>
                                <Text style={Styles.addressText}>{new Date(item.visited_at).toLocaleDateString()}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}

const Styles: Record<string, any> = {
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fefff7ff',
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 16,
        color: 'black',
    },
    item: {
        backgroundColor: '#f0f0f0',
        padding: 12,
        borderRadius: 8,
        marginVertical: 4,
        width: '100%',
    },
    itemText: {
        fontSize: 16,
        marginVertical: 4,
        color: 'black',
    },
    addressText: {
        fontSize: 14,
        color: '#555',
        marginVertical: 2,
    }
}