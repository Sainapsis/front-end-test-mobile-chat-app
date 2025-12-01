import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  selectedContainer: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  infoContainer: {
    marginLeft: 16,
    flex: 1,
  },
  statusText: {
    fontSize: 14,
    color: '#8F8F8F',
    marginTop: 4,
  },
}); 