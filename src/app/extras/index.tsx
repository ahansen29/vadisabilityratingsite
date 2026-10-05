import { View } from 'react-native';
import { CardLinks } from '@/components/CardLinks';
import { Hero, PageHead, Wrap } from '@/components/ui';
import { useTheme } from '@/lib/themeContext';

export default function Extras() {
  const { C } = useTheme();
  return (
    <View>
      <PageHead crumbs={[['Extras', '/extras']]} title="Extras: Money Tools for Your VA Disability Pay" description="Free money tools built around VA disability pay: a high-yield savings calculator and a FIRE early-retirement calculator." />
      <Hero eyebrow="Extras" title="Make your VA pay work" lead="Tools for what comes after the rating: saving it, investing it, and retiring on it. They use your pay from the Calculator." />
      <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
        <Wrap>
          <CardLinks
            cards={[
              { href: '/extras/savings', title: 'Savings calculator', sub: 'Deposit your VA pay into a high-yield savings account each month and see what it grows to.', cta: 'Open the calculator' },
              { href: '/extras/fire', title: 'FIRE calculator', sub: 'How much less you need invested to retire early, and how many years sooner you could, with VA pay as income.', cta: 'Open the calculator' },
            ]}
          />
        </Wrap>
      </View>
    </View>
  );
}
