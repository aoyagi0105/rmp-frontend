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
import { useEffect, useState } from "react";
import results from "@/data/result.json";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Result() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    type langType = keyof typeof results[0]["title"];
    const [lang, setLang] = useState<langType>("ko");
    const [rankedData, setRankedData] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [email, setEmail] = useState("");
    const router = useRouter();

    useEffect(() => {
        try {
            const storedResult = sessionStorage.getItem("result");
            const storedLang = localStorage.getItem("lang") as langType;

            if (storedLang && results[0]?.title[storedLang]) {
                setLang(storedLang);
            }

            if (storedResult) {
                const parsed = JSON.parse(storedResult);
                // rankedData가 객체 배열이거나 숫자 배열일 수 있는 경우 처리
                if (Array.isArray(parsed)) {
                    setRankedData(parsed);
                }
            }
        } catch (e) {
            console.error("Failed to parse result data", e);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // UI 텍스트 용 언어별 번역 (홈 버튼 등)
    const uiTexts = {
        ko: { title: "RMP 동기 진단 결과", empty: "진단 결과 데이터가 없습니다.", restart: "테스트 다시 하기", email: "이메일 보내기" },
        en: { title: "RMP Motivation Profile Result", empty: "No test result data found.", restart: "Retake Test", email: "Send Email" },
        ja: { title: "RMP 動機診断結果", empty: "診断結果データが存在しません。", restart: "テストを再試行", email: "メールを送信" },
        zh: { title: "RMP 动机测试结果", empty: "未找到测试结果数据。", restart: "重新测试", email: "发送邮件" },
    };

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
                            <Text color="gray.600">{uiTexts[lang]?.empty || uiTexts.en.empty}</Text>
                            <Button colorPalette="teal" onClick={() => router.push("/")}>
                                {uiTexts[lang]?.restart || uiTexts.en.restart}
                            </Button>
                        </Stack>
                    </Card.Body>
                </Card.Root>
            </Center>
        );
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            await axios.post(apiUrl + "/api/email", {
                rank1Data: results.find((r) => r.id === rankedData[0]) || results[rankedData[0]],
                rank2Data: results.find((r) => r.id === rankedData[1]) || results[rankedData[1]],
                rank3Data: results.find((r) => r.id === rankedData[2]) || results[rankedData[2]],
                email: email,
            });
            // console.log("Email sent successfully:", res.data);
        } catch (error) {
            console.error("Failed to send email", error);
        }
        // router.push("/");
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
                            {uiTexts[lang]?.title || uiTexts.en.title}
                        </Heading>
                    </Box>

                    {/* 16가지 욕구 순위 결과 리스트 */}
                    <Stack gap={6}>
                        {rankedData.map((resultIndex: number, rank: number) => {
                            // json 데이터 인덱스 매핑 (id-1 형태이거나 수치 자체인 케이스 처리)
                            const itemData = results.find((r) => r.id === resultIndex) || results[resultIndex];
                            console.log("rankedData:", rankedData, "resultIndex:", resultIndex, "itemData:", itemData, "rank:", rank);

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
                            {uiTexts[lang]?.restart || uiTexts.en.restart}
                        </Button>
                    </Center>

                    {/* 이메일 보내기 */}
                    <Center pt={4}>
                        <form onSubmit={handleSubmit}>
                            <Input
                                placeholder="Enter your email"
                                marginRight={10}
                                width="300px"
                                onChange={(e) => setEmail(e.target.value)}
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
                            >
                                {uiTexts[lang]?.email || uiTexts.en.email}
                            </Button>
                        </form>
                    </Center>
                </Stack>
            </Container>
        </Box>
    );
}