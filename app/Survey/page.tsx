'use client';

import {
  Text,
  Stack,
  Button,
  Box,
  Heading,
  NativeSelect,
  Card,
  Progress,
  HStack,
  Container,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import questions from "@/data/questions.json";
import answerOptions from "@/data/answer.json";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function Survey() {
  type langType = keyof typeof questions[0]['text'];
  const [lang, setLang] = useState<langType>("en");
  const [currentPage, setCurrentPage] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const savedName = sessionStorage.getItem("userName");
  const router = useRouter();

  // 저장된 언어 로드
  useEffect(() => {
    const savedLang = localStorage.getItem("lang") as langType;

    if (savedLang) {
      setLang(savedLang);
    }
  }, []);

  const itemsPerPage = 6;
  const totalPages = Math.ceil(questions.length / itemsPerPage);

  const currentQuestions = questions.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  // 현재 페이지의 모든 문항에 응답했는지 확인
  const isCurrentPageComplete = currentQuestions.every(
    (question) => userAnswers[question.id] !== undefined
  );

  // 페이지 이동 함수 (페이지 변경 시 상단으로 스크롤)
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
      scrollToTop();
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
      scrollToTop();
    }
  };

  const handleLangChange = (newLang: langType) => {
    setLang(newLang);
    localStorage.setItem("lang", newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCurrentPageComplete) return;

    setIsSubmitting(true);
    try {
      const response = await axios.post("http://127.0.0.1:80/api/survey", {
        answers: userAnswers,
        submittedAt: new Date().toISOString(),
        savedName,
      });
      if (response.status === 200) {
        sessionStorage.setItem("result", JSON.stringify(response.data.datas));
        router.push("/Result");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("server error : ", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 전체 진행률 계산 (%)
  const totalAnsweredCount = Object.keys(userAnswers).length;
  const progressPercent = Math.round((totalAnsweredCount / questions.length) * 100);

  return (
    <Box bg="gray.50" minH="100vh" pb={16}>
      {/* 상단 고정 헤더 & 프로그레스 바 */}
      <Box
        position="sticky"
        top={0}
        zIndex={10}
        bg="white"
        borderBottom="1px solid"
        borderColor="gray.200"
        shadow="sm"
      >
        <Container maxW="800px" py={3} px={4}>
          <HStack justify="space-between" align="center" mb={2}>
            <Heading size="md" color="gray.800" fontWeight="bold">
              RMP Test
            </Heading>

            {/* 언어 선택 드롭다운 */}
            <Box w="130px">
              <NativeSelect.Root size="sm">
                <NativeSelect.Field
                  value={lang}
                  onChange={(e) => handleLangChange(e.target.value as langType)}
                  fontWeight="medium"
                >
                  <option value="ko">🇰🇷 한국어</option>
                  <option value="en">🇺🇸 English</option>
                  <option value="ja">🇯🇵 日本語</option>
                  <option value="zh">🇨🇳 中文</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>
          </HStack>

          {/* 진행 상황 프로그레스 바 */}
          <Stack gap={1}>
            <HStack justify="space-between" fontSize="xs" color="gray.500" fontWeight="medium">
              <Text>Page {currentPage + 1} / {totalPages}</Text>
              <Text>{progressPercent}% Completed</Text>
            </HStack>
            <Progress.Root value={progressPercent} size="sm" colorPalette="teal" rounded="full">
              <Progress.Track bg="gray.100">
                <Progress.Range />
              </Progress.Track>
            </Progress.Root>
          </Stack>
        </Container>
      </Box>

      {/* 메인 설문 영역 */}
      <Container maxW="800px" pt={6} px={4}>
        <form onSubmit={handleSubmit}>
          <Stack gap={6}>
            {currentQuestions.map((q) => {
              const selectedValue = userAnswers[q.id];

              return (
                <Card.Root
                  key={q.id}
                  bg="white"
                  shadow="sm"
                  rounded="xl"
                  border="1px solid"
                  borderColor={selectedValue !== undefined ? "teal.200" : "gray.200"}
                  transition="all 0.2s"
                >
                  <Card.Body p={{ base: 5, md: 6 }}>
                    <Stack gap={4}>
                      {/* 질문 번호 및 텍스트 */}
                      <Text fontSize={{ base: "md", md: "lg" }} fontWeight="semibold" color="gray.800">
                        <Text as="span" color="teal.600" mr={2}>
                          Q{q.id}.
                        </Text>
                        {q.text[lang]}
                      </Text>

                      {/* 선택지 목록 (라디오 카드버튼 형태) */}
                      <HStack
                        gap={2}
                        justify="space-between"
                        wrap={{ base: "wrap", md: "nowrap" }}
                      >
                        {answerOptions.map((opt) => {
                          const isSelected = selectedValue === opt.point;

                          return (
                            <Button
                              key={opt.id}
                              type="button"
                              flex={1}
                              minW={{ base: "45%", md: "auto" }}
                              h="48px"
                              variant={isSelected ? "solid" : "outline"}
                              colorPalette={isSelected ? "teal" : "gray"}
                              borderColor={isSelected ? "teal.500" : "gray.200"}
                              bg={isSelected ? "teal.500" : "white"}
                              color={isSelected ? "white" : "gray.700"}
                              fontSize={{ base: "xs", md: "sm" }}
                              fontWeight={isSelected ? "bold" : "normal"}
                              rounded="lg"
                              _hover={{
                                bg: isSelected ? "teal.600" : "gray.50",
                                borderColor: isSelected ? "teal.600" : "gray.300",
                              }}
                              onClick={() =>
                                setUserAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt.point,
                                }))
                              }
                            >
                              {opt.text[lang]}
                            </Button>
                          );
                        })}
                      </HStack>
                    </Stack>
                  </Card.Body>
                </Card.Root>
              );
            })}

            {/* 하단 페이지 이동 및 제출 버튼 영역 */}
            <HStack justify="space-between" pt={4}>
              <Button
                type="button"
                variant="outline"
                colorPalette="gray"
                size="lg"
                px={8}
                rounded="xl"
                onClick={handlePrev}
                disabled={currentPage === 0}
              >
                이전 (Prev)
              </Button>

              {currentPage === totalPages - 1 ? (
                <Button
                  type="submit"
                  colorPalette="teal"
                  size="lg"
                  px={10}
                  rounded="xl"
                  fontWeight="bold"
                  disabled={!isCurrentPageComplete}
                  loading={isSubmitting}
                  shadow="md"
                >
                  제출하기 (Submit)
                </Button>
              ) : (
                <Button
                  type="button"
                  colorPalette="teal"
                  size="lg"
                  px={8}
                  rounded="xl"
                  onClick={handleNext}
                  disabled={!isCurrentPageComplete}
                >
                  다음 (Next)
                </Button>
              )}
            </HStack>
          </Stack>
        </form>
      </Container>
    </Box>
  );
}