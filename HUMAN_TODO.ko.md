# Eunseong Lee 님의 제출 체크리스트

표기 이름은 **Eunseong Lee**, 작품명은 **Legato Pointer**, 트랙은 **AI for Accessibility**입니다. 공개 경로에는 요청하신 `stillpoint`를 유지했습니다. 개인 자격 확인과 영상 업로드, 최종 제출은 직접 하셔야 합니다. 선택 작업을 빼면 약 50~80분을 잡고, 영상 처리 시간도 따로 확보하세요.

**권장 제출 시각은 2026년 12월 26일 토요일 낮 12시(미국 태평양 표준시, PST), 한국 시각 12월 27일 오전 5시입니다.** [공식 일정](https://ai-for-humanity.devpost.com/details/dates)상 최종 마감은 **12월 27일 일요일 0시 PST, 한국 시각 같은 날 오후 5시**입니다. 미국 기준 27일이 시작되는 순간입니다.

## 1. 참가 자격과 등록 · 5~10분

- [ ] [대회 첫 화면](https://ai-for-humanity.devpost.com/)과 [규정](https://ai-for-humanity.devpost.com/rules)에서 학생 자격, 거주국의 성년 기준과 참가 제한 지역을 직접 확인하세요. 첫 화면에는 학생이면서 자국 법정 성년 연령을 넘어야 한다고 적혀 있고, 규정에는 미성년자의 허락에 관한 문구도 있습니다. 문구가 서로 다르므로 더 엄격한 기준으로 확인하세요. 경계가 불명확하면 등록 전에 주최 측에 문의하세요.
- [ ] Devpost 로그인 → 대회 **Overview** → **Join hackathon** 또는 등록 버튼 → 필수 질문과 약관 확인 → 등록 완료. 이미 등록했다면 대회 페이지에서 **Start project** 또는 기존 초안이 보이는지 확인하세요. 개인 참가가 가능합니다.

## 2. 공개 상태 확인 · 2~3분

- [ ] [GitHub 저장소](https://github.com/smb17118-ctrl/stillpoint)와 [시연 페이지](https://smb17118-ctrl.github.io/stillpoint/)를 각각 여세요. 저장소는 이미 공개됐습니다. 확인용 로그인은 필요 없습니다. 관리할 때만 GitHub → **Sign in**에서 `smb17118-ctrl` 계정을 쓰세요.
- [ ] 저장소 → **Actions** → **Verify and deploy**에서 최신 실행을 확인하고 [Releases](https://github.com/smb17118-ctrl/stillpoint/releases/latest)에서 제출 파일이 열리는지 확인하세요. 저장소를 새로 만들거나 다시 배포할 필요가 없습니다.

- [ ] 한 번에 받으려면 릴리스에서 `legato-pointer-submission.zip`을 내려받고 압축을 푸세요. 제출용 원고·영상·이미지는 `submission/`에, 입력란별 복사용 텍스트는 `copy/`에 있습니다. 로컬 작업본에서는 `release/copy/`를 열면 됩니다. `copy/devpost-story.txt`와 `copy/youtube-description.txt`에는 입력할 본문만 담겨 있습니다. 파일럿 결과나 개인 설명을 추가했다면 수정한 최신 원고를 쓰세요.

## 3. 직접 체감해 보기 · 2분

- [ ] PC에서 시연 → **Tremor replay → Moderate** → **Legato Pointer → Off** → 가상 양식의 **Confirm refill**을 눌러 보세요. **On**으로 바꿔 다시 누르세요. 실제 주문은 없습니다.
- [ ] **Tremor replay → Off**로 원래 움직임을 확인하고 **Strength**를 바꿔 보세요. **Pause / Play**, **Reset**, **Tab**과 **Enter**도 시험해 보세요. 지연, 튀는 동작, 의도치 않은 클릭이 있으면 운영체제와 브라우저, 동작 순서를 이 대화에 알려 주세요. 건강 정보는 필요 없습니다.

## 4. 본인 말로 설명할 준비 · 12~18분

- [ ] [README](README.md) → [모델 카드](docs/MODEL_CARD.md) → [평가 결과](docs/EVALUATION.md) → [한계와 안전장치](docs/RESPONSIBLE_AI.md)를 읽으세요. [사전등록](https://github.com/smb17118-ctrl/stillpoint/commit/d57fb5d5df43f33a3632337a0c73f7cfdf990562)이 평가 전에 이뤄졌다는 점과 재현 명령을 확인하세요.
- [ ] 다음 내용을 스스로 설명해 보세요. 실제 자료는 태블릿 펜 궤적입니다. 커서 클릭은 시뮬레이션입니다. Moderate는 의학적 중증도를 뜻하지 않습니다. 두 모델은 각각 흔들림과 목표물 후보를 추정합니다. 위험한 버튼은 직접 눌러야 합니다. 웹 시연은 커서를 보정하고, 확장 프로그램은 실제 포인터를 옮기지 않은 채 클릭을 돕습니다.
- [ ] 첫 화면의 비교 시연과 영상 속 클릭은 연출입니다. 셀프 테스트 예시도 자동 입력입니다. 실제 환자가 제품을 써서 얻은 성과로 소개하면 안 됩니다. 적은 수의 보정만으로 오작동률 상한을 보장할 수 없습니다.

## 5. 선택 작업 · 시간 여유가 있을 때만

- [ ] **파일럿 1명당 10분, 총 35~60분**. [동의 문구와 절차](submission/pilot/README.md)를 먼저 읽으세요. 동의한 성인 3~5명과 **Self-test**를 사용합니다. **Off**, **Moderate** 각각 한 번씩 진행하고 매번 **Export JSON**을 누르세요. 이름 없이 `p1-off.json`, `p1-moderate.json` 형식으로 `submission/pilot/data/`에 두세요. PowerShell에서 프로젝트 폴더로 이동한 뒤 `node run.mjs pilot`을 실행하세요. 저장소의 작업본에서 [제출문](submission/devpost.md)과 README에만 결과 단락이 추가됩니다. 결과 요약을 검토하고 개인별 원본은 공개하지 마세요. 실제로 진행하지 않았으면 추가할 단락이 없습니다.
- [ ] **커뮤니티 의견 요청 5분, 회신 대기 별도**. [영문 요청안](submission/pilot/feedback.md)을 읽고 해당 커뮤니티 규칙에 따라 직접 문의하세요. 동의받은 정확한 문구만 인용하세요. 심사 관련 홍보나 투표 요청은 하지 마세요.
- [ ] **직접 내레이션 15~25분, 렌더링 별도**. 완성된 영상은 무음으로도 이해됩니다. 직접 녹음할 경우 [대본](submission/video/narration.md)을 시간에 맞게 읽고 `submission/video/voiceover.wav`로 저장하세요. 기존 MP4를 복사해 보관한 뒤 프로젝트 폴더에서 `node run.mjs video`를 실행하고 들어 보세요. 다른 PC는 [미디어 빌드 안내](docs/MEDIA.md)에 따라 먼저 준비해야 합니다. 음성 버전은 직접 검토한 뒤 업로드하세요. 외부 음악은 필요 없습니다.
- [ ] **확장 프로그램 확인 3분**. [ZIP](submission/downloads/legato-pointer-extension.zip) 압축 풀기 → 데스크톱 Chrome 주소창 `chrome://extensions` → **Developer mode** → **Load unpacked** → `manifest.json`이 든 폴더 → 공개 시연의 **Extension → Try a near miss here** → 확장 아이콘 → **Enable on this tab**. 데모의 **Details** 왼쪽 가장자리 바로 밖에서 시험해 보세요. **Esc**로 중지합니다. 결제, 의료, 계정 등 중요한 페이지에서는 켜지 마세요.

## 6. YouTube 업로드 · 5~10분과 처리 시간

- [ ] [YouTube Studio](https://studio.youtube.com/) 로그인 → **Create → Upload videos → Select files** → [legato-pointer.mp4](submission/video/legato-pointer.mp4). [제목과 설명](submission/video/youtube.md)의 각 항목 본문만 복사하세요. 설명에 포함된 AI 공개 문구를 먼저 확인하세요.
- [ ] **Details**에서 대상 시청자와 정책 질문에 사실대로 답하세요. 맞춤 썸네일이 가능하면 **Thumbnail → Upload thumbnail**에서 [영상용 PNG](submission/images/video-thumbnail.png)를 선택하세요. 영어 자막이 이미 화면에 들어 있습니다. 선택형 자막도 올릴 때는 **Subtitles → 영상 선택 → Add language → English → Add → Upload file → With timing**에서 [영문 SRT](submission/video/captions.srt)를 쓰세요. 미리보기에서 자막이 겹치는지 확인하세요.
- [ ] **Next → Checks → Visibility**에서 가능하면 **Public**을 선택하고 **Publish**하세요. **Unlisted**를 선택한다면 대회 규정상 허용되며 로그인 없이 Devpost에 삽입 재생되는지 확인하고 **Save**하세요. **Private**는 피하세요. 공개 기간에는 공개 상태를 유지하세요. 링크 복사 → `[[HUMAN: YouTube URL]]` 자리에 반영 → Devpost의 **Video demo link**에도 같은 URL을 붙여 넣으세요.

## 7. Devpost 초안 입력 · 12~18분

- [ ] [대회 Overview](https://ai-for-humanity.devpost.com/) → **Start project**. 초안이 존재하면 이어서 편집하세요. 다른 출품작을 추가하거나 같은 작품을 두 번 등록하지 마세요.
- [ ] **Manage Team** → 단독 참가라면 본인만 남기세요. **Project Overview** → [제출문](submission/devpost.md)의 **Project name**과 **Tagline**에서 **Pick** 뒤의 내용만 넣으세요. **Thumbnail image** → [3:2 GIF](submission/images/thumbnail.gif). 움직이지 않거나 거부되면 [PNG](submission/images/thumbnail.png)로 교체하세요.
- [ ] **Project Details → Project story**에 `## TL;DR`부터 **Verified references** 마지막 줄까지만 붙여 넣으세요. 상단의 후보 목록과 작업 지시문은 제외하세요. 표가 제대로 보이지 않으면 각 행을 글머리표로 바꿔 같은 내용을 유지하세요.
- [ ] **Built with tags**에 실제로 사용한 도구를 하나씩 넣으세요. **Try it Out**에 공개 데모 주소를 가장 먼저, GitHub 저장소 주소를 이어서 넣으세요. **Image Gallery**에 [캡션과 순서](submission/images/captions.md)에 따라 `01`부터 `06`까지 PNG 6장을 추가하세요. **Video demo link**에 앞서 복사한 YouTube URL을 넣으세요.
- [ ] **Additional Details** → 실제 참가 형태에 맞게 **Individual** 등을 선택하세요. 트랙 선택란이 있으면 **AI for Accessibility**를 고르세요. 주최 측 추가 질문과 필수 동의 항목은 직접 읽고 사실대로 작성하세요. 실제 입력 화면은 계정과 행사 설정에 따라 달라질 수 있습니다.

## 8. 본인 기여와 문구 확인 · 5~8분

- [ ] [AI 공개 및 본인 확인 목록](docs/AI_DISCLOSURE.md)에서 실제로 한 항목만 확인하세요. 전략·명세에 Claude를 썼다는 설명도 본인이 확인해야 합니다. 이 세션에서는 요청서의 작업 모델 별칭 `GPT-6.3 Astra`를 독립적으로 확인할 수 없어 구현 도구를 **OpenAI Codex**로 적었습니다. 확실히 검증한 내용만 추가하세요. AI가 구현, 시험, 문서 초안과 영상 제작을 크게 도왔다는 사실은 공개해야 합니다.
- [ ] `[[HUMAN: optional true personal note]]`는 선택 사항입니다. 제공된 개인 사연이 없으므로 사실인 이야기가 없다면 그대로 생략하세요. 본문에는 개인 사연이 들어 있지 않습니다. 제출할 화면에서 `HUMAN`을 검색해 남은 표시를 없애세요. 이름, 계정, 저자 역할, 영상 설명, 사이트와 제출문의 숫자·한계가 일치하는지 확인하세요.

## 9. 제출과 비로그인 확인 · 5~8분

- [ ] **Submit** 탭 → 모든 필수 단계의 완료 표시와 미리보기 확인 → **Submit project** → 제출 완료 상태를 확인하고 프로젝트 주소를 보관하세요. 초안 저장만으로는 제출되지 않습니다. **12월 26일 낮 12시 PST까지** 완료하는 것을 권합니다.
- [ ] PC에서 **Ctrl+Shift+N**으로 Chrome 시크릿 창을 열어 Devpost 제출물, 실제 시연, GitHub 저장소, YouTube 영상을 점검하세요. 행사에서 갤러리를 숨긴 기간에는 확인할 수 있는 제출 완료 표시와 직접 링크를 먼저 점검하세요. 동영상이 로그인 없이 재생되는지, 버튼과 링크가 작동하는지 확인하세요.
- [ ] 심사와 발표가 지날 때까지 기존 주소와 내용을 유지하세요. **12월 29일 PST가 끝날 때까지** 공개 사이트, 저장소, 릴리스와 영상의 공개 상태 및 제출 내용을 변경하지 마세요. 한국 시각으로 12월 30일 오후 5시까지입니다.

## 10. 필요할 때만 규정 문의 · 2분

[Discussions](https://ai-for-humanity.devpost.com/) 탭에서 기존 답변을 먼저 확인하세요. 중복된 심사 항목의 뜻이 궁금하면 제출 전 다음처럼 간단히 질문할 수 있습니다.

> Could you clarify the intended name of the second “Innovation & Creativity” criterion listed at 20%? Thank you.

공식 페이지에 반복된 항목의 비중을 임의로 다른 기준에 배정하지 않았습니다. [Devpost 입력 안내](https://help.devpost.com/article/126-know-your-submission-steps)와 [YouTube 업로드 안내](https://support.google.com/youtube/answer/57407?hl=en)를 참고하세요.
