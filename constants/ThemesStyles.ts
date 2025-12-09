import {StyleSheet} from 'react-native';

export const ThemesStyles = {
  light: StyleSheet.create({
    view: {
      color: '#11181C',
      backgroundColor: '#fff',
    },
    text: {
      color: '#11181C',
    },
    tabBar: {
      backgroundColor: '#ecedeecf',
    },
    modal: {
      backgroundColor: 'rgb(0, 0, 0, 0.2)',
    },
    icon: {
      color: 'black',
    },
  }),
  dark: StyleSheet.create({
    view: {
      color: '#ECEDEE',
      backgroundColor: '#151718',
    },
    text: {
      color: '#ECEDEE',
    },
    tabBar: {
      backgroundColor: '#6e6e6f19',
    },
    modal: {
      backgroundColor: 'rgb(0, 0, 0, 0.2)',
    },
    icon: {
      color: 'white',
    },
  }),
};
