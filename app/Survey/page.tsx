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
import { useState } from "react";
import questions from "@/data/questions.json";
import answerOptions from "@/data/answer.json";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useLang, type Lang } from "@/lib/storage";

const uiTexts = {
  ko: { page: "페이지", completed: "완료", prev: "이전", next: "다음", submit: "제출하기", error: "제출에 실패했습니다. 잠시 후 다시 시도해 주세요." },
  en: { page: "Page", completed: "Completed", prev: "Prev", next: "Next", submit: "Submit", error: "Submission failed. Please try again in a moment." },
  ja: { page: "ページ", completed: "完了", prev: "前へ", next: "次へ", submit: "提出する", error: "送信に失敗しました。しばらくしてから再度お試しください。" },
  zh: { page: "页", completed: "已完成", prev: "上一页", next: "下一页", submit: "提交", error: "提交失败，请稍后重试。" },
};

export default function Survey() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [lang, setLang] = useLang();
  const [currentPage, setCurrentPage] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const router = useRouter();
  const t = uiTexts[lang];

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCurrentPageComplete) return;

    setIsSubmitting(true);
    setSubmitError(false);
    try {
      // 서버 렌더링 중에는 sessionStorage가 없으므로 제출 시점에 읽음
      const savedName = sessionStorage.getItem("userName");
      const response = await axios.post(apiUrl + "/api/survey", {
        answers: userAnswers,
        submittedAt: new Date().toISOString(),
        savedName,
      });
      if (response.status === 200) {
        sessionStorage.setItem("result", JSON.stringify(response.data.datas));
        router.push("/Result");
      } else {
        setSubmitError(true);
      }
    } catch (error) {
      console.error("server error : ", error);
      setSubmitError(true);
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
                  onChange={(e) => setLang(e.target.value as Lang)}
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
              <Text>{t.page} {currentPage + 1} / {totalPages}</Text>
              <Text>{progressPercent}% {t.completed}</Text>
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

            {submitError && (
              <Box bg="red.50" color="red.700" border="1px solid" borderColor="red.200" rounded="lg" px={4} py={3} fontSize="sm">
                {t.error}
              </Box>
            )}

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
                {t.prev}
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
                  {t.submit}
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
                  {t.next}
                </Button>
              )}
            </HStack>
          </Stack>
        </form>
      </Container>
    </Box>
  );
}