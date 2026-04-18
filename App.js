import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Button } from 'react-native';
import { ButtonGroup } from 'react-native-elements';

const Stack = createNativeStackNavigator();

const sampleData = [
  {
    prompt: 'Who is the Green Ninja?',
    type: 'multiple-choice',
    choices: ['Kai', 'Lloyd', 'Cole', 'Jay', 'Zane'],
    correct: 1,
  },
  {
    prompt: 'Which snake tribe tombs did Lloyd open?',
    type: 'multiple-answer',
    choices: ['Hypnobrai', 'Venomari', 'Fangpyre', 'Anacondrai', 'Constrictai'],
    correct: [0, 2, 3],
  },
  {
    prompt: 'The best way to defeat an enemy is by making them your friend.',
    type: 'true-false',
    choices: ['True', 'False'],
    correct: 0,
  },
];

export function Question({ route, navigation }) {
  const { data, index, answers } = route.params;
  const question = data[index];

  const [selected, setSelected] = useState(
    question.type === 'multiple-answer' ? [] : null
  );

  const handleSelect = (i) => {
    if (question.type === 'multiple-answer') {
      if (selected.includes(i)) {
        setSelected(selected.filter((x) => x !== i));
      } else {
        setSelected([...selected, i]);
      }
    } else {
      setSelected(i);
    }
  };

  const handleNext = () => {
    const updatedAnswers = [...answers];
    updatedAnswers[index] = selected;

    if (index + 1 < data.length) {
      navigation.replace('Question', {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    } else {
      navigation.replace('Summary', {
        data,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.prompt}</Text>

      <ButtonGroup
        testID="choices"
        vertical
        buttons={question.choices}
        selectedIndexes={
          question.type === 'multiple-answer' ? selected : undefined
        }
        selectedIndex={
          question.type !== 'multiple-answer' ? selected : undefined
        }
        onPress={handleSelect}
      />

      <Button
        title="Next"
        testID="next-question"
        onPress={handleNext}
        disabled={
          question.type === 'multiple-answer'
            ? selected.length === 0
            : selected === null
        }
      />
    </View>
  );
}

export function Summary({ route }) {
  const { data, answers } = route.params;

  let score = 0;

  const isCorrect = (correct, answer) => {
    if (Array.isArray(correct)) {
      return (
        Array.isArray(answer) &&
        correct.length === answer.length &&
        correct.every((c) => answer.includes(c))
      );
    }
    return correct === answer;
  };

  data.forEach((q, i) => {
    if (isCorrect(q.correct, answers[i])) score++;
  });

  return (
    <ScrollView style={styles.container}>
      <Text testID="total" style={styles.score}>
        Score: {score} / {data.length}
      </Text>

      {data.map((q, i) => {
        const userAnswer = answers[i];
        const correct = q.correct;

        return (
          <View key={i} style={styles.questionBlock}>
            <Text style={styles.prompt}>{q.prompt}</Text>

            {q.choices.map((choice, idx) => {
              const isChosen = Array.isArray(userAnswer)
                ? userAnswer.includes(idx)
                : userAnswer === idx;

              const isAnswerCorrect = Array.isArray(correct)
                ? correct.includes(idx)
                : correct === idx;

              let textStyle = {};

              if (isChosen && isAnswerCorrect) {
                textStyle = { fontWeight: 'bold' };
              } else if (isChosen && !isAnswerCorrect) {
                textStyle = { textDecorationLine: 'line-through' };
              }

              return (
                <Text key={idx} style={[styles.choice, textStyle]}>
                  {choice}
                </Text>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Question">
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{ data: sampleData, index: 0, answers: [] }}
        />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  prompt: {
    fontSize: 18,
    marginBottom: 15,
  },
  score: {
    fontSize: 22,
    marginBottom: 20,
  },
  questionBlock: {
    marginBottom: 20,
  },
  choice: {
    fontSize: 16,
    marginVertical: 2,
  },
});
