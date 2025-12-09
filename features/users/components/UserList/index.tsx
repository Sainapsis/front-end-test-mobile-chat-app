import {FlatList, StyleSheet} from 'react-native';
import {useUsersServer} from '../../hooks/useUsersServer';
import UserListItem from '../UserListItem';

export default function UserList({onSelectUser}: {onSelectUser: (userId: string) => void}) {
  const {users} = useUsersServer();

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item.id}
      renderItem={({item}) => <UserListItem user={item} onSelect={() => onSelectUser(item.id)} />}
      contentContainerStyle={styles.listContainer}
    />
  );
}

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 20,
  },
});
