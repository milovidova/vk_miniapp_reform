import { View, SplitLayout, SplitCol } from '@vkontakte/vkui'
import { Home } from './panels/Home'

export const App = () => {
  return (
    <SplitLayout>
      <SplitCol>
        <View activePanel="home">
          <Home id="home" fetchedUser={null} />
        </View>
      </SplitCol>
    </SplitLayout>
  )
}
