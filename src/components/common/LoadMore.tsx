import { View } from 'react-native';
import Button from '../widgets/Button';

const LoadMore = ({
  onPress,
  isLoading,
}: {
  onPress: () => void;
  isLoading: boolean;
}): React.ReactElement => {
  return (
    <View style={{ flexGrow: 1, alignItems: 'center', marginBottom: 10 }}>
      <Button
        title="Load More"
        customStyles={{ width: 'auto', justifyContent: 'center' }}
        disabled={isLoading}
        loading={isLoading}
        onPress={onPress}
      />
    </View>
  );
};

export default LoadMore;
