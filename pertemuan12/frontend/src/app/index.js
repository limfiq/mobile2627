import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

export default function IndexScreen() {
  const { loading, token } = useAuth();

  if (loading) {
    return (
      <View style={styles.layar}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return <Redirect href={token ? '/barang' : '/login'} />;
}

const styles = StyleSheet.create({
  layar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
  },
});
