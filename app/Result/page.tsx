'use client';

import {
    Text,
    Stack,
    Box,
    Heading,
    Card,
    Badge,
    Container,
    Button,
    HStack,
    Center,
    Separator,
    Input,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import results from "@/data/result.json";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useLang, useStorageItem } from "@/lib/storage";

// UI 텍스트 용 언어별 번역 (홈 버튼 등)
const uiTexts = {
    ko: { title: "RMP 동기 진단 결과", empty: "진단 결과 데이터가 없습니다.", restart: "테스트 다시 하기", email: "이메일 보내기", emailPlaceholder: "이메일을 입력해 주세요", emailSent: "이메일을 보냈습니다.", emailFailed: "이메일 전송에 실패했습니다. 다시 시도해 주세요." },
    en: { title: "RMP Motivation Profile Result", empty: "No test result data found.", restart: "Retake Test", email: "Send Email", emailPlaceholder: "Enter your email", emailSent: "Email sent.", emailFailed: "Failed to send email. Please try again." },
    ja: { title: "RMP 動機診断結果", empty: "診断結果データが存在しません。", restart: "テストを再試行", email: "メールを送信", emailPlaceholder: "メールアドレスを入力してください", emailSent: "メールを送信しました。", emailFailed: "メールの送信に失敗しました。もう一度お試しください。" },
    zh: { title: "RMP 动机测试结果", empty: "未找到测试结果数据。", restart: "重新测试", email: "发送邮件", emailPlaceholder: "请输入你的邮箱", emailSent: "邮件已发送。", emailFailed: "邮件发送失败，请重试。" },
};

type EmailStatus = "idle" | "sending" | "sent" | "failed";

export default function Result() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const [lang] = useLang();
    const [storedResult] = useStorageItem("session", "result");
    const [email, setEmail] = useState("");
    const [emailStatus, setEmailStatus] = useState<EmailStatus>("idle");
    const router = useRouter();
    const t = uiTexts[lang];

    // undefined = 아직 저장소를 읽기 전 (서버 렌더링 / hydration 중)
    const isLoading = storedResult === undefined;

    const rankedData = useMemo<number[]>(() => {
        if (!storedResult) return [];
        try {
            const parsed = JSON.parse(storedResult);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.error("Failed to parse result data", e);
            return [];
        }
    }, [storedResult]);

    if (isLoading) {
        return (
            <Center minH="100vh" bg="gray.50">
                <Text fontSize="lg" color="gray.600">Loading results...</Text>
            </Center>
        );
    }

    // 데이터가 없는 예외 경우
    if (!rankedData || rankedData.length === 0) {
        return (
            <Center minH="100vh" bg="gray.50" px={4}>
                <Card.Root maxW="400px" w="100%" textAlign="center" p={6} rounded="2xl" shadow="md">
                    <Card.Body>
                        <Stack gap={4}>
                            <Text color="gray.600">{t.empty}</Text>
                            <Button colorPalette="teal" onClick={() => router.push("/")}>
                                {t.restart}
                            </Button>
                        </Stack>
                    </Card.Body>
                </Card.Root>
            </Center>
        );
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (emailStatus === "sending") return;

        setEmailStatus("sending");
        try {
            await axios.post(apiUrl + "/api/email", {
                rank1Data: results[rankedData[0]],
                rank2Data: results[rankedData[1]],
                rank3Data: results[rankedData[2]],
                email: email,
                lang,
            });
            setEmailStatus("sent");
        } catch (error) {
            console.error("Failed to send email", error);
            setEmailStatus("failed");
        }
    };

    return (
        <Box bg="gray.50" minH="100vh" py={{ base: 8, md: 12 }} px={4}>
            <Container maxW="800px">
                <Stack gap={8}>
                    {/* 상단 결과 타이틀 헤더 */}
                    <Box textAlign="center">
                        <Badge colorPalette="teal" variant="plain" size="lg" px={3} py={1} rounded="full" mb={2}>
                            RMP Profile
                        </Badge>
                        <Heading size={{ base: "2xl", md: "3xl" }} color="gray.800" fontWeight="bold">
                            {t.title}
                        </Heading>
                    </Box>

                    {/* 16가지 욕구 순위 결과 리스트 */}
                    <Stack gap={6}>
                        {rankedData.map((resultIndex: number, rank: number) => {
                            // 백엔드는 0부터 시작하는 묶음 번호를 돌려줌 (0 = Power ... 15 = Tranquility)
                            const itemData = results[resultIndex];

                            if (!itemData) return null;

                            const isTop3 = rank < 3; // 상위 Top 3 항목은 강조 스타일 적용

                            return (
                                <Card.Root
                                    key={rank}
                                    bg="white"
                                    shadow={isTop3 ? "md" : "sm"}
                                    rounded="2xl"
                                    border="1px solid"
                                    borderColor={isTop3 ? "teal.300" : "gray.200"}
                                    overflow="hidden"
                                    transition="all 0.2s"
                                >
                                    <Card.Body p={{ base: 5, md: 7 }}>
                                        <Stack gap={4}>
                                            {/* 순위 표기 뱃지 + 제목 */}
                                            <HStack gap={3} align="center" wrap="wrap">
                                                <Badge
                                                    colorPalette={isTop3 ? "teal" : "gray"}
                                                    variant={isTop3 ? "solid" : "subtle"}
                                                    size="lg"
                                                    px={3}
                                                    py={1}
                                                    rounded="md"
                                                    fontWeight="bold"
                                                >
                                                    RANK {rank + 1}
                                                </Badge>
                                                <Heading
                                                    size={{ base: "md", md: "lg" }}
                                                    color="gray.800"
                                                    fontWeight="bold"
                                                    wordBreak="keep-all"
                                                >
                                                    {itemData.title[lang]}
                                                </Heading>
                                            </HStack>

                                            <Separator borderColor="gray.100" />

                                            {/* 결과 내역 설명 본문 */}
                                            <Text
                                                fontSize={{ base: "sm", md: "md" }}
                                                color="gray.700"
                                                lineHeight="relaxed"
                                                whiteSpace="pre-line"
                                            >
                                                {itemData.text[lang]}
                                            </Text>
                                        </Stack>
                                    </Card.Body>
                                </Card.Root>
                            );
                        })}
                    </Stack>

                    {/* 하단 홈으로 돌아가기 / 재검사 버튼 */}
                    <Center pt={4}>
                        <Button
                            colorPalette="teal"
                            size="lg"
                            px={10}
                            h="54px"
                            rounded="xl"
                            fontWeight="bold"
                            shadow="md"
                            _hover={{ transform: "translateY(-2px)", shadow: "lg" }}
                            transition="all 0.2s"
                            onClick={() => router.push("/")}
                        >
                            {t.restart}
                        </Button>
                    </Center>

                    {/* 이메일 보내기 */}
                    <Stack pt={4} gap={3} alignItems="center">
                        <form onSubmit={handleSubmit}>
                            <Input
                                type="email"
                                required
                                placeholder={t.emailPlaceholder}
                                marginRight={10}
                                width="300px"
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setEmailStatus("idle");
                                }}
                                value={email}
                            />
                            <Button
                                type="submit"
                                colorPalette="teal"
                                size="lg"
                                px={10}
                                h="54px"
                                rounded="xl"
                                fontWeight="bold"
                                shadow="md"
                                _hover={{ transform: "translateY(-2px)", shadow: "lg" }}
                                transition="all 0.2s"
                                loading={emailStatus === "sending"}
                            >
                                {t.email}
                            </Button>
                        </form>
                        {emailStatus === "sent" && (
                            <Text fontSize="sm" color="teal.600">{t.emailSent}</Text>
                        )}
                        {emailStatus === "failed" && (
                            <Text fontSize="sm" color="red.600">{t.emailFailed}</Text>
                        )}
                    </Stack>
                </Stack>
            </Container>
        </Box>
    );
}