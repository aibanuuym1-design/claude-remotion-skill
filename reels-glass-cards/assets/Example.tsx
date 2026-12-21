// Example.tsx — образец композиции в стиле reels-glass-cards (≈20 секунд).
// Файлы в public/: talk.mp4 (говорящая голова 1080×1920), cards/*.jpg (скрины прошлых роликов),
// cannes.jpg (фото для панели), person.webm (альфа-матт человека, опционально).
// Тайминги слов брать из распознавания речи (кадр = секунда × 30).
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  AppIcon, ArcText, BounceLetters, CardFan, Card3D, ChatWindow, CommentField, CompareBars,
  Connector, Cursor, Footage, GoldOrbitWord, HookTitle, IconNode, LightLeak, PhotoPanel,
  Subtitle, WineWipe,
} from "./components";

const S = (sec: number) => Math.round(sec * 30);

export const ExampleReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* 1. Футаж. Фокус-режим, пока на экране крупный UI */}
    <Footage src="talk.mp4" focus={[{ from: S(4), to: S(8.5) }, { from: S(8.5), to: S(10.5), dark: true }]} />

    {/* 2. ХУК 0–3 с: заголовок + веер карточек снизу */}
    <Sequence from={0} durationInFrames={S(3.2)}>
      <HookTitle light="Какие" accent="ролики" slab="я стала делать?" at={2} exitAt={S(2.9)} />
      <Card3D src="cards/1.jpg" x={40} y={1180} w={260} rotY={25} rotZ={-8} at={0} exitAt={S(2.9)} />
      <Card3D src="cards/2.jpg" x={390} y={1250} w={280} rotY={0} rotZ={2} at={4} exitAt={S(2.9)} />
      <Card3D src="cards/3.jpg" x={740} y={1180} w={260} rotY={-25} rotZ={8} at={8} exitAt={S(2.9)} />
    </Sequence>

    {/* 3. Иконка приложения над головой + субтитр с плашкой */}
    <Sequence from={S(3)} durationInFrames={S(1.2)}>
      <AppIcon at={0} exitAt={S(1)}>
        <span style={{ fontSize: 80 }}>✦</span>
      </AppIcon>
    </Sequence>
    <Sequence from={S(3)} durationInFrames={S(1.2)}>
      <Subtitle
        exitAt={S(1)}
        lines={[
          { style: "light", words: [{ t: "когда", at: 0 }, { t: "научилась", at: 5 }] },
          { style: "bold", words: [{ t: "монтировать", at: 12 }] },
          { style: "slab", words: [{ t: "в", at: 22 }, { t: "ChatGPT?", at: 24 }] },
        ]}
      />
    </Sequence>

    {/* 4. ФОКУС: веер карточек → окно чата с печатью */}
    <Sequence from={S(4.2)} durationInFrames={S(1.6)}>
      <CardFan srcs={["cards/1.jpg", "cards/2.jpg", "cards/3.jpg"]} x={250} y={260} at={0} exitAt={S(1.4)} />
    </Sequence>
    <Sequence from={S(5.8)} durationInFrames={S(2.8)}>
      <ChatWindow at={0} exitAt={S(2.5)} chip="Референс" chipAt={8} prompt="Повтори принцип этой анимации" typeAt={14} />
      <Cursor path={[{ f: 0, x: 300, y: 600 }, { f: 10, x: 200, y: 640 }, { f: 40, x: 860, y: 700 }]} clickAt={[10]} />
      <Subtitle exitAt={S(2.5)} lines={[{ style: "light", words: [{ t: "и", at: 6 }, { t: "попросила", at: 9 }] }, { style: "pink", words: [{ t: "ChatGPT", at: 20 }] }]} />
    </Sequence>
    <LightLeak at={S(8.4)} />

    {/* 5. Нормальный режим: цепочка иконок над головой */}
    <Sequence from={S(10.5)} durationInFrames={S(3)}>
      <IconNode icon="scissors" x={200} y={260} at={0} exitAt={S(2.7)} />
      <Connector x1={200} y1={260} x2={540} y2={220} at={10} exitAt={S(2.7)} />
      <IconNode icon="bezier" x={540} y={220} at={14} exitAt={S(2.7)} />
      <Connector x1={540} y1={220} x2={880} y2={290} at={26} exitAt={S(2.7)} />
      <IconNode icon="code" x={880} y={290} at={30} exitAt={S(2.7)} />
      <Subtitle
        exitAt={S(2.7)}
        lines={[
          { style: "light", words: [{ t: "При", at: 0 }, { t: "этом", at: 4 }, { t: "я", at: 8 }] },
          { style: "bold", words: [{ t: "не", at: 12 }, { t: "монтажёр", at: 16 }] },
        ]}
      />
    </Sequence>

    {/* 6. Полосы сравнения */}
    <Sequence from={S(13.5)} durationInFrames={S(2.5)}>
      <CompareBars bars={[{ label: "Амбиции", value: 0.95, at: 0, gold: true }, { label: "Возможности", value: 0.18, at: 18 }]} exitAt={S(2.2)} />
      <Subtitle exitAt={S(2.2)} lines={[{ style: "light", words: [{ t: "мои", at: 18 }, { t: "технические", at: 22 }] }, { style: "serif", words: [{ t: "ВОЗМОЖНОСТИ", at: 32 }] }]} />
    </Sequence>

    {/* 7. Диагональный вайп → фото-панель */}
    <WineWipe at={S(15.8)} />
    <Sequence from={S(16)} durationInFrames={S(2)}>
      <PhotoPanel src="cannes.jpg" title="Cannes" at={0} exitAt={S(1.8)} />
      <Subtitle exitAt={S(1.8)} lines={[{ style: "bold", words: [{ t: "Каннский", at: 4 }] }, { style: "serif", words: [{ t: "кинофестиваль,", at: 14 }] }]} />
    </Sequence>

    {/* 8. Золотое слово с орбитой → дуга → CTA */}
    <Sequence from={S(18)} durationInFrames={S(1)}>
      <GoldOrbitWord text="Идея" at={0} exitAt={S(0.8)} />
    </Sequence>
    <Sequence from={S(18.5)} durationInFrames={S(0.8)}>
      <BounceLetters text="прыгают" at={0} exitAt={S(0.6)} y={1500} size={70} />
    </Sequence>
    <Sequence from={S(19)} durationInFrames={S(1)}>
      <ArcText text="Монтаж" at={0} exitAt={S(0.8)} />
    </Sequence>
    <Sequence from={S(19.5)} durationInFrames={S(1.5)}>
      <CommentField word="монтаж" at={0} typeAt={6} />
    </Sequence>
  </AbsoluteFill>
);
