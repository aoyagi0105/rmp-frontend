'use client'

import { Text, Input, Field, Stack, Button, AbsoluteCenter, Box, RadioGroup, RadioCardRoot, HStack, RadioCardItem, Center } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import questions from "@/data/questions.json";
import answerOptions from "@/data/answer.json";
import axios from "axios";
import { useRouter } from "next/navigation";
import { NativeSelect } from "@chakra-ui/react"

export default function Survey() {
  type langType = keyof typeof questions[0]['text'];
  const [lang, setLang] = useState<langType>("en");
  const [currentPage, setCurrentPage] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const lang = localStorage.getItem("lang") as langType;
    console.log("selected lang : ", lang);
  }, [lang]);

  const itemsPerPage = 6;
  const totalPages = Math.ceil(questions.length / itemsPerPage);
  const router = useRouter();

  const currentQuestions = questions.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );
  const isCurrentPageComplete = currentQuestions.every(
    (question) => userAnswers[question.id] !== undefined
  );

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await axios.post('http://127.0.0.1:80/api/survey', {
        answers: userAnswers,
        submittedAt: new Date().toISOString(),
      });
      if (response.status === 200) {
        // alert("submit complete!");
        console.log(response.data);
        sessionStorage.setItem("result", JSON.stringify(response.data.datas));
        router.push('/Result');
      }

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("server error : ", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
    >
      <Box
        bg={"bg.warning"}
        position="relative"
        minH="100vh"
        display={"flex"}
        flexDirection={"column"}
        alignItems={"center"}
        p={5}
      >
        <Stack
          textAlign={"center"}
          borderColor={"black"}
        >

          {/* 상단의 제목 */}
          <Box>
            <Text>
              RMP Test
            </Text>
          </Box>

          {/* 언어 선택 select*/}
          <Box
            display="flex"
            justifyContent="flex-end"
            w="100%"
          >
            <Box
              background={"white"}
              w={"150px"}>
              <NativeSelect.Root>
                <NativeSelect.Field
                  onChange={(e) => {
                    setLang(e.target.value as langType);
                    console.log("selected lang : ", e.target.value);
                    localStorage.setItem("lang", e.target.value as langType);
                  }}>
                  <option value={"en"}>english</option>
                  <option value={"ja"}>japanese</option>
                  <option value={"ko"}>korean</option>
                  <option value={"zh"}>chinese</option>
                </NativeSelect.Field>

                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>
          </Box>


          {/* 질문지 */}
          <Box
            p={5}
            borderColor={"black"}
            textAlign="left"
          >
            <Stack gap={4} >
              {currentQuestions.map((q) => (
                // 질문
                <Box key={q.id}>
                  {/* 질문 */}
                  <Text fontSize={30}>
                    {q.id}. {q.text[lang]}
                  </Text>

                  {/* 답변 */}
                  <RadioGroup.Root
                    value={userAnswers[q.id]?.toString()}
                    onValueChange={(e) => setUserAnswers({
                      ...userAnswers,
                      [q.id]: Number(e.value)
                    })}
                  >
                    <HStack justify={"space-between"} gap={30}>
                      {answerOptions.map((opt) => (
                        <RadioGroup.Item
                          key={opt.id}
                          value={opt.point.toString()}
                          px={4}
                          py={3}
                          minW="120px"
                          minH="56px"
                          justifyContent="center"
                        >
                          <RadioGroup.ItemHiddenInput />
                          <RadioGroup.ItemIndicator />
                          <RadioGroup.ItemText
                            fontSize={30}
                          >{opt.text[lang]}</RadioGroup.ItemText>
                        </RadioGroup.Item>
                      ))}
                    </HStack>

                  </RadioGroup.Root>
                </Box>
              ))}

              {/* submit button */}
              {currentPage === totalPages - 1 ?
                (<Center>
                  <Button
                    type="submit"
                    disabled={!isCurrentPageComplete}
                    loading={isSubmitting}
                  >
                    submit
                  </Button>
                </Center>) : <></>}
            </Stack>
          </Box>
        </Stack>
        {/* prev/next button */}
        <Box marginTop={5} w="100%">
          <HStack justify={"space-around"} >
            <Button
              type="button"
              onClick={handlePrev}
            >
              prev
            </Button>
            <Button
              type="button"
              onClick={handleNext}
              disabled={currentPage === totalPages - 1 || !isCurrentPageComplete}
            >
              next
            </Button>
          </HStack>
        </Box>
      </Box >
    </form>
  );
}
