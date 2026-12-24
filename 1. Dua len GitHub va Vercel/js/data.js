/* Dữ liệu: danh sách 62 trò, câu hỏi mẫu, bộ phân loại, bộ sắp xếp */
'use strict';
const GROUPS = {
  doi:  {ten:'Trò theo đội', nhan:'Theo đội', bt:'👥', mau:'#6d28d9', img:'robot', mota:'Chia lớp 2–4 đội thi với nhau trên màn chiếu — đội nào nhanh và đúng, đội đó thắng.'},
  lop:  {ten:'Trò cá nhân · cả lớp cùng chơi', nhan:'Cá nhân · cả lớp', bt:'🙋', mau:'#db2777', img:'rungchuong', mota:'Cô điều khiển từng câu trên màn chiếu, cả lớp cùng trả lời. Trò có nhãn Thẻ giấy dùng được cho lớp không có điện thoại.'},
  tu:   {ten:'Trò cá nhân · mỗi em tự chơi', nhan:'Cá nhân tự chơi', bt:'📱', mau:'#0284c7', img:'ong', mota:'Mỗi em tự chơi theo tốc độ của mình: bắn mục tiêu, ghép cặp, kéo thả, mở quà, leo đỉnh…'},
  ten:  {ten:'Trò gọi tên học sinh trả lời', nhan:'Gọi tên', bt:'🎯', mau:'#d97706', img:'vongquay', mota:'Không cần điện thoại: vòng quay, đua vịt, hái táo, hộp thần kì… gọi tên một bạn lên trả lời.'}
};
// id | nhóm | tên | cần gì | mô tả | cách chơi ngắn | thẻ giấy
const GAMES = `
qua|doi|Ô Quà Bí Mật|Không cần điện thoại|Đội chọn ô, trả lời đúng thì mở quà bí mật: cộng điểm, nhân đôi, cướp điểm, đổi điểm…|Tới lượt, đội chạm một hộp quà rồi trả lời câu hỏi.
chuong|doi|Chuông Vàng Tốc Độ|Câu hỏi tuỳ chọn|Cô mở chuông, đội nào bấm chuông trước thì giành quyền trả lời, các đội còn lại bị khoá.|Bấm phím 1–4 hoặc chạm nút chuông của đội mình. Bấm trước hiệu lệnh là mất lượt.
tranh|doi|Bức Tranh Bí Ẩn|Cần câu hỏi|Trả lời đúng để lật từng mảnh ghép, đội nào đoán ra bức tranh sớm được nhiều điểm.|Đúng thì chọn một mảnh để lật. Bấm “Đoán tranh” bất cứ lúc nào.
robot|doi|Đại Chiến Robot|Cần câu hỏi|Mỗi đội một robot có máu và giáp; đúng liên tiếp 3 câu tung siêu đòn, sai thì hỏng giáp.|Đúng thì robot bắn đối thủ, 3 câu đúng liên tiếp là siêu đòn.
bang|doi|Đảo Băng Tan Chảy|Cần câu hỏi|Mỗi đội đứng trên một tảng băng đang tan, trả lời đúng để giữ đảo, sai thì đảo tan nhanh hơn.|Băng tan dần sau mỗi lượt. Đúng thì băng dày lên, sai thì vỡ một mảng.
dua|doi|Đường Đua Đỉnh Núi|Cần câu hỏi|Các đoàn tàu leo núi, mỗi câu đúng đưa tàu tiến lên, tới đỉnh trước thì thắng.|Mỗi câu đúng tàu chạy lên một chặng.
keoco|doi|Kéo Co Tri Thức|Cần câu hỏi|Hai đội thi trả lời, đội nào đúng nhiều hơn thì kéo dây về phía mình.|Đúng thì kéo mạnh, sai thì bị trượt chân.
thuthanh|doi|Thủ Thành|Cần câu hỏi|Mỗi đội giữ một lâu đài có thanh máu, trả lời đúng để bắn phá thành đội bạn.|Đúng thì được chọn thành để bắn.
thap|doi|Xây Tháp Tri Thức|Cần câu hỏi|Các đội trả lời đúng để xây toà tháp của mình cao dần, chạm mây trước thì thắng.|Mỗi câu đúng, cần cẩu thả thêm một tầng.
bingo|lop|Đập Bí Ngô|Cần câu hỏi|20 quả bí ngô, mỗi quả giấu kẹo, câu hỏi hoặc phần thưởng bất ngờ.|Chạm một quả bí để đập.|1
dunglen|lop|Đứng Lên, Ngồi Xuống|Cần câu hỏi|Cả lớp cùng chơi: đúng thì đứng, sai thì ngồi — có câu đảo luật để thử độ tinh ý.|Chạm tên những bạn làm sai luật sau mỗi câu.|1
latmanh|lop|Lật Mảnh Ghép|Cần câu hỏi|Cả lớp trả lời, đúng thì một mảnh ghép lật ra, lộ dần bức tranh bí ẩn.|Đúng thì chọn mảnh ghép muốn lật.|1
ochu|lop|Ô Chữ Bí Mật|Cần câu hỏi|Mỗi hàng ngang là một câu hỏi; mở đủ các hàng thì cột dọc hiện ra TỪ KHOÁ bí mật.|Chạm một hàng để mở câu hỏi của hàng đó.
rungchuong|lop|Rung Chuông Vàng|Cần câu hỏi|Cả lớp cùng trả lời, sai hoặc hết giờ thì mất một tim; người trụ lại cuối cùng thắng.|Sau mỗi câu, chạm tên những bạn trả lời sai.|1
tenlua|lop|Tên Lửa Định Mệnh|Cần câu hỏi|Tên lửa có ngòi ẩn được chuyền khắp lớp, ai đang giữ khi ngòi cháy hết thì rời cuộc chơi.|Trả lời đúng mới được chuyền tên lửa đi.|1
vonghoa|lop|Vòng Hoa Quay Số|Cần câu hỏi|Vòng hoa nhiều cánh đánh số rực rỡ: cô bấm quay, hoa dừng ở cánh số mấy thì câu hỏi số đó hiện ra.|Bấm quay, trả lời câu ở cánh hoa vừa dừng.|1
thegiay|lop|Thẻ Giấy Giơ Cao|Không cần điện thoại|Mỗi em giơ thẻ A, B, C hoặc D; cô bấm hiện đáp án, cả lớp tự chấm điểm của mình.|Đếm số thẻ mỗi loại rồi bấm hiện đáp án.|1
cung|tu|Bắn Cung Trúng Bia|Cần câu hỏi|Mỗi đáp án là một tấm bia; em chạm vào tấm bia mang đáp án đúng để mũi tên bay tới.|Chạm vào tấm bia đúng.
chem|tu|Chém Hoa Quả|Cần câu hỏi|Các đáp án là hoa quả bay vọt lên — em chạm để chém trúng quả mang đáp án đúng!|Vuốt ngang hoặc chạm vào quả đúng khi nó bay lên.
saobang|tu|Bắt Sao Băng|Cần câu hỏi|Các đáp án là những ngôi sao băng vút qua bầu trời đêm; chạm vào ngôi sao đúng trước khi nó biến mất.|Chạm ngôi sao đúng khi nó vút qua.
bongbay|tu|Bóng Bay Bay Lên|Cần câu hỏi|Các quả bóng bay mang đáp án bay lên trời, em chạm để làm nổ quả bóng mang đáp án đúng.|Chạm nổ quả bóng đúng.
chuot|tu|Đập Chuột Chũi|Cần câu hỏi|Mỗi hang chuột mang một đáp án; chuột thò đầu lên bất chợt, em nhanh tay đập đúng con.|Đập con chuột mang đáp án đúng khi nó thò lên.
ech|tu|Ếch Nhảy Lá Sen|Cần câu hỏi|Các đáp án nằm trên những chiếc lá sen; chạm vào lá sen đúng để chú ếch nhảy sang.|Chạm lá sen đúng, ếch nhảy dần sang bờ bên kia.
hung|tu|Hứng Quả|Cần câu hỏi|Các đáp án là những quả rơi từ trên cây xuống; em hứng đúng quả mang đáp án đúng vào giỏ.|Kéo giỏ sang trái, phải (hoặc phím ← →). Né những quả sai.
maybay|tu|Lái Máy Bay|Cần câu hỏi|Các đáp án là những đám mây; em lái máy bay tới đúng đám mây mang đáp án đúng.|Kéo máy bay lên, xuống (hoặc phím ↑ ↓) để bay vào đám mây đúng.
thapthu|tu|Tháp Phòng Thủ|Cần câu hỏi|Lũ quái vật nhỏ mang đáp án tiến về lâu đài; chạm vào con mang đáp án đúng để tháp bắn hạ.|Bắn con mang đáp án đúng trước khi nó tới lâu đài.
ran|tu|Rắn Con Tìm Mồi|Cần câu hỏi|Mỗi đáp án là một con mồi, rắn ăn trúng con mồi nào thì chọn đáp án đó.|Rắn bò theo ngón tay (hoặc phím mũi tên). Ăn con mồi đúng.
xathu|tu|Xạ Thủ Tri Thức|Cần câu hỏi|Em ngắm và bắn vào đáp án đúng — trúng càng nhanh, điểm càng cao.|Bia chạy qua lại, ngắm rồi chạm để bắn.
ong|tu|Ong Tìm Chữ|Cần câu hỏi|Chú ong bay tới từng bông hoa nhặt chữ cái, ghép lại thành đáp án đúng.|Chạm các bông hoa theo đúng thứ tự để ghép đáp án.
ghep|tu|Ghép Cặp Trí Nhớ|Không cần câu hỏi|Lật thẻ tìm cặp câu hỏi – đáp án tương ứng; máy tự chấm, ai xong sớm được thưởng.|Lật hai thẻ, đúng cặp thì được giữ lại.
phanloai|tu|Kéo Thả Phân Loại|Không cần câu hỏi|Chia các thẻ vào đúng nhóm: động vật, thực vật, đồ dùng… máy tự chấm ngay.|Kéo thẻ vào nhóm, hoặc chạm thẻ rồi chạm nhóm.
sapxep|tu|Sắp Xếp Thứ Tự|Không cần câu hỏi|Sắp xếp các thẻ theo đúng thứ tự: số đếm, các bước làm việc, dòng thời gian…|Kéo thẻ, hoặc dùng nút ▲ ▼ để đổi chỗ.
cao|tu|Cào Thẻ Trúng Thưởng|Cần câu hỏi|Trả lời đúng một câu thì nhận một tấm thẻ phủ lớp bạc: chạm để cào lộ phần thưởng bí mật.|Đúng thì được cào một thẻ.
cauca|tu|Câu Cá Vui|Cần câu hỏi|Đúng một câu thì được cầm cần câu: chạm vào chú cá đang bơi để câu về — coi chừng đôi ủng cũ!|Đúng thì được thả câu một lần.
daokho|tu|Đào Kho Báu Bãi Biển|Cần câu hỏi|Đúng một câu thì được đào 3 ô cát trong 9 ô: dưới cát có thể giấu vỏ sò, ngọc trai hay rương nhỏ.|Đúng thì được đào 3 ô.
daovang|tu|Đào Vàng|Cần câu hỏi|Đúng một câu thì được thả móc câu đi đào vàng: canh đúng lúc bấm để móc trúng vàng, kim cương.|Móc đu đưa, canh đúng hướng rồi chạm để thả.
xucxac|tu|Đổ Xúc Xắc|Cần câu hỏi|Đúng một câu thì được đổ hai viên xúc xắc: tổng chấm càng lớn điểm thưởng càng nhiều.|Đúng thì được đổ xúc xắc, ra đôi được thưởng thêm.
gapthu|tu|Gắp Thú Bông|Cần câu hỏi|Đúng một câu thì được điều khiển chiếc càng: canh đúng lúc thả xuống để gắp một món đồ chơi.|Càng chạy qua lại, chạm để thả xuống.
hopqua|tu|Mở Hộp Quà|Cần câu hỏi|Đúng một câu thì được chọn 1 trong 3 hộp quà bí mật: có hộp thưởng to, có hộp chỉ có lời chúc.|Đúng thì chọn một hộp quà.
bongro|tu|Ném Bóng Rổ|Cần câu hỏi|Đúng một câu thì được ném bóng: rổ trượt qua lại, bấm đúng lúc để bóng rơi vào rổ.|Rổ trượt qua lại, chạm để ném. Có 2 quả bóng mỗi lượt.
nonquay|tu|Nón Quay May Mắn|Cần câu hỏi|Đúng một câu thì được quay chiếc nón may mắn: có ô nhân điểm, ô thưởng lớn, cũng có ô trừ điểm.|Đúng thì được quay nón.
phitieu|tu|Phi Tiêu Trúng Đích|Cần câu hỏi|Đúng một câu thì được phóng phi tiêu: tâm ngắm lướt qua lại, bấm đúng lúc để trúng bia.|Tâm ngắm lướt qua bia, chạm để phóng. Gần tâm nhiều điểm.
cucai|tu|Nhổ Củ Cải|Cần câu hỏi|Đúng một câu thì được nhổ củ cải: bấm thật nhanh trong 6 giây để kéo củ cải lên khỏi mặt đất.|Đúng thì chạm thật nhanh trong 6 giây.
xepthap|tu|Xếp Tháp Cao|Cần câu hỏi|Đúng một câu thì được xếp thêm tầng: khối gạch trượt qua lại, chạm đúng lúc để khối rơi vào chỗ.|Khối gạch trượt qua lại, chạm để thả đúng chỗ.
cun|tu|Chú Cún Vượt Rào|Cần câu hỏi|Đúng một câu thì chú cún chạy tới hàng rào: bấm NHẢY đúng lúc để cún bay qua.|Chạm (hoặc phím cách) để cún nhảy qua 3 hàng rào.
dinhcao|tu|Chinh Phục Đỉnh Cao|Cần câu hỏi|Leo lên Đỉnh Tri Thức qua 5 chặng: chân núi, rừng trúc, vách đá, biển mây, tuyết trắng.|Mỗi câu đúng leo thêm một đoạn, sai thì trượt nhẹ xuống.
hanhtrinh|tu|Hành Trình Tri Thức|Cần câu hỏi|Nhân vật lên đường tới Lâu Đài Tri Thức qua làng, rừng, sông, núi và cầu mây.|Mỗi câu đúng đi tiếp một chặng.
mecung|tu|Thoát Khỏi Mê Cung|Cần câu hỏi|Nhân vật lạc vào mê cung 4 tầng: Vườn Cỏ, Hang Đá, Lâu Đài Băng, Hầm Lửa. Mỗi câu đúng mở một cánh cửa.|Mỗi câu đúng mở một cánh cửa để đi tiếp.
timkho|tu|Truy Tìm Kho Báu|Cần câu hỏi|Theo tấm bản đồ cổ qua 4 hòn đảo để tìm rương báu. Mỗi câu đúng là một manh mối.|Mỗi câu đúng thuyền đi thêm một đoạn trên bản đồ.
vuon|tu|Vườn Cây Vui|Cần câu hỏi|Mỗi câu đúng là một lần tưới nước: cây lớn dần từ mầm non đến cây ra quả.|Mỗi câu đúng được tưới nước một lần.
pizza|tu|Tiệm Pizza Mini|Cần câu hỏi|Mỗi câu đúng là thêm một nguyên liệu lên chiếc bánh; đủ 6 nguyên liệu thì bánh ra lò.|Đúng thì chọn một nguyên liệu rắc lên bánh.
sankho|tu|Săn Kho Báu|Cần câu hỏi|Đúng một câu thì mở một rương: có thể nhận vàng, nhân đôi điểm, hoặc lời chúc may mắn.|Đúng thì chọn một rương để mở.
doanhinh|tu|Trắc Nghiệm Đoán Hình|Cần câu hỏi|Mỗi câu đúng sẽ tô màu một số ô, chọn đúng hết thì ghép thành hình ý nghĩa.|Mỗi câu đúng tô thêm màu, đoán xem là hình gì.
ve|tu|Vẽ Tranh Sáng Tạo|Không cần câu hỏi|Cô ra đề, học sinh vẽ ngay trên màn hình bằng ngón tay hoặc chuột, rồi khoe tranh với cả lớp.|Chọn màu, vẽ rồi bấm Khoe tranh.
nopanh|tu|Nộp Ảnh Bài Làm|Không cần câu hỏi|Cô ra đề, học sinh làm vào vở rồi chụp ảnh bài làm tải lên ngay trong giờ để cô xem.|Chọn ảnh bài làm, ghi tên rồi bấm Nộp.
hopthan|ten|Chiếc Hộp Thần Kì|Câu hỏi tuỳ chọn|Chiếc hộp rung lắc, bật nắp, phép màu bắn ra tên một bạn kèm một thử thách bất ngờ.|
chupmu|ten|Chụp Mũ Gọi Tên|Câu hỏi tuỳ chọn|Chiếc mũ chạy qua hàng học sinh, mũ chụp trúng ai thì tên người đó hiện ra.|
duavit|ten|Đua Vịt Gọi Tên|Câu hỏi tuỳ chọn|Một đàn vịt mang tên các bạn thi bơi trên sông, vịt nào về đích đầu tiên thì bạn đó được gọi.|
vongquay|ten|Vòng Quay Gọi Tên|Câu hỏi tuỳ chọn|Vòng quay may mắn gọi tên từ danh sách lớp cô dán vào — quay là hồi hộp!|
haitao|ten|Hái Táo Gọi Tên|Câu hỏi tuỳ chọn|Cây táo sai quả, mỗi quả giấu một cái tên; cô chọn một quả, quả táo rơi xuống giỏ và tên hiện ra.|
phihanh|ten|Phi Hành Gia Gọi Tên|Câu hỏi tuỳ chọn|Một loạt tàu không gian bay trên bầu trời, cô chọn một tàu bất kì thì tên học sinh hiện ra.|
goinha|ten|Cô Gọi Về Nhà|Câu hỏi tuỳ chọn|Màn hình điện thoại của cô: dò danh bạ, bấm gọi, xem bạn nào bắt máy.|
`.trim().split('\n').map(l=>{const [id,nhom,ten,can,mota,cach,the]=l.split('|');return {id,nhom,ten,can,mota,cach,the:!!the}});
const GAME = Object.fromEntries(GAMES.map(g=>[g.id,g]));

// Câu hỏi | đáp án đúng | sai 1 | sai 2 | sai 3 | gợi ý
const SAMPLE_RAW = {
'Tin học':`
Thiết bị nào dùng để nhập chữ vào máy tính?|Bàn phím|Màn hình|Loa|Máy in|Em gõ chữ bằng thiết bị này.
Phím nào dùng để xoá kí tự ở phía trước con trỏ?|Backspace|Enter|Shift|Caps Lock|Phím này có mũi tên chỉ sang trái.
Phần mềm nào giúp em soạn thảo văn bản?|Microsoft Word|Máy tính (Calculator)|Paint|Trình duyệt web|Tên phần mềm có nghĩa là “từ”.
Khi thấy tin nhắn lạ yêu cầu gửi mật khẩu, em nên làm gì?|Không gửi và báo cho người lớn|Gửi ngay cho nhanh|Chia sẻ cho cả lớp|Trả lời trêu lại|Mật khẩu là bí mật của riêng em.
Tổ hợp phím nào dùng để sao chép?|Ctrl + C|Ctrl + V|Ctrl + Z|Ctrl + P|Chữ C là chữ đầu của từ “Copy”.
1 byte bằng bao nhiêu bit?|8 bit|2 bit|10 bit|16 bit|Bằng số chân của con nhện.
Thiết bị nào đưa thông tin ra ngoài?|Máy in|Chuột|Bàn phím|Micro|Thiết bị này cho em bản giấy.
Phần mềm nào dùng để truy cập trang web?|Trình duyệt web|Phần mềm vẽ|Trình chiếu|Bảng tính|Google Chrome là một ví dụ.
Mật khẩu nào mạnh nhất?|Hoa@Mai2809#|123456|matkhau|abcdef|Mật khẩu mạnh có chữ hoa, số và kí hiệu.
Tổ hợp phím nào dùng để hoàn tác thao tác vừa làm?|Ctrl + Z|Ctrl + S|Ctrl + A|Ctrl + X|Chữ cái cuối cùng của bảng chữ cái tiếng Anh.`,
'Toán tiểu học':`
7 × 8 bằng bao nhiêu?|56|54|48|63|7 × 7 = 49, thêm một lần 7 nữa.
Hình nào có 3 cạnh?|Hình tam giác|Hình vuông|Hình tròn|Hình chữ nhật|“Tam” nghĩa là ba.
1 giờ có bao nhiêu phút?|60 phút|100 phút|30 phút|24 phút|Kim phút quay đúng một vòng.
45 + 27 bằng bao nhiêu?|72|62|71|82|5 + 7 = 12, viết 2 nhớ 1.
Số liền sau của 99 là số nào?|100|98|101|90|Lấy 99 cộng thêm 1.
Một nửa của 36 là bao nhiêu?|18|16|12|20|Lấy 36 chia cho 2.
Chu vi hình vuông cạnh 5 cm là bao nhiêu?|20 cm|25 cm|10 cm|15 cm|Hình vuông có 4 cạnh bằng nhau.
1 kg bằng bao nhiêu gam?|1000 g|100 g|10 g|10 000 g|“Ki-lô” nghĩa là một nghìn.
63 : 9 bằng bao nhiêu?|7|8|6|9|9 nhân mấy thì bằng 63?
Số nào là số chẵn?|48|35|71|93|Số chẵn có tận cùng là 0, 2, 4, 6, 8.`,
'Toán THCS':`
Số nào là số nguyên tố?|17|15|21|27|Số nguyên tố chỉ có hai ước là 1 và chính nó.
Giá trị của (−3)² bằng bao nhiêu?|9|−9|6|−6|Tích hai số cùng dấu là số dương.
Tổng ba góc trong một tam giác bằng bao nhiêu?|180°|90°|360°|270°|Bằng số đo của góc bẹt.
Nghiệm của phương trình 2x + 6 = 0 là gì?|x = −3|x = 3|x = 6|x = −6|Chuyển 6 sang vế phải rồi chia cho 2.
ƯCLN(12, 18) bằng bao nhiêu?|6|3|36|2|Tìm số lớn nhất mà cả 12 và 18 cùng chia hết.
25% của 80 bằng bao nhiêu?|20|25|40|16|25% là một phần tư.
Tam giác vuông có hai cạnh góc vuông 3 cm và 4 cm. Cạnh huyền dài bao nhiêu?|5 cm|7 cm|6 cm|12 cm|Dùng định lí Pythagore.
Kết quả của a² · a³ là gì?|a⁵|a⁶|a|2a⁵|Nhân hai luỹ thừa cùng cơ số: cộng số mũ.
√49 bằng bao nhiêu?|7|−7|24,5|14|Số không âm nào bình phương lên bằng 49?
Khai triển (x + 1)² ta được gì?|x² + 2x + 1|x² + 1|x² − 2x + 1|x² + x + 1|Bình phương của một tổng.`,
'Tiếng Việt':`
Từ nào là từ chỉ màu sắc?|xanh biếc|chạy nhảy|cái bàn|thông minh|Màu của nước biển.
Từ nào trái nghĩa với “chăm chỉ”?|lười biếng|siêng năng|cần cù|chịu khó|Người không muốn làm việc.
Từ nào viết đúng chính tả?|sạch sẽ|xạch sẽ|sạch xẽ|xạch xẽ|Cả hai tiếng đều viết với s.
Từ nào là từ láy?|long lanh|hoa hồng|sách vở|bàn ghế|Hai tiếng lặp lại âm đầu.
Cuối câu hỏi, em dùng dấu gì?|Dấu chấm hỏi|Dấu chấm|Dấu phẩy|Dấu hai chấm|Tên của dấu đã nói lên điều đó.
Từ nào đồng nghĩa với “to lớn”?|khổng lồ|nhỏ bé|tí hon|gầy gò|Người ta hay nói “người … lồ”.
Từ nào là động từ?|chạy|ngôi nhà|đẹp|cao|Từ chỉ hoạt động.
“Mặt trời đỏ như quả cầu lửa” dùng biện pháp gì?|So sánh|Nhân hoá|Điệp từ|Đảo ngữ|Trong câu có từ “như”.
Điền từ: “Có công mài sắt, có ngày nên …”|kim|vàng|bạc|dao|Vật nhỏ dùng để khâu vá.
Từ nào là danh từ?|bông hoa|nở rộ|rực rỡ|rất|Từ chỉ sự vật.`,
'Tiếng Anh':`
“Quyển sách” trong tiếng Anh là gì?|book|pen|ruler|desk|Bắt đầu bằng chữ b.
What colour is the sky on a sunny day?|blue|brown|black|pink|Màu xanh da trời.
She ___ to school every day.|goes|go|going|gone|Chủ ngữ She, thì hiện tại đơn.
Which one is an animal?|elephant|apple|table|pencil|Con vật có chiếc vòi dài.
What is the opposite of “hot”?|cold|warm|big|tall|Trời mùa đông.
How many days are there in a week?|seven|five|six|ten|Từ thứ Hai đến Chủ nhật.
I ___ a student.|am|is|are|be|Đi với chủ ngữ “I”.
Which word is a fruit?|banana|carrot|bread|milk|Quả màu vàng, dài và cong.
“Good morning” được dùng vào lúc nào?|buổi sáng|buổi tối|nửa đêm|lúc đi ngủ|Morning nghĩa là …
The past tense of “go” is ___.|went|goed|gone|going|Đây là động từ bất quy tắc.`,
'Khoa học tự nhiên':`
Cây xanh hấp thụ khí nào khi quang hợp?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen|Khí chúng ta thở ra nhiều hơn khi hít vào.
Nước sôi ở bao nhiêu độ C (áp suất thường)?|100 °C|0 °C|50 °C|80 °C|Một số tròn trăm.
Bộ phận nào bơm máu đi khắp cơ thể?|Tim|Phổi|Gan|Dạ dày|Em nghe thấy nó đập thình thịch.
Hành tinh nào gần Mặt Trời nhất?|Sao Thuỷ|Sao Kim|Trái Đất|Sao Hoả|Hành tinh nhỏ nhất Hệ Mặt Trời.
Đơn vị đo lực là gì?|Newton (N)|Mét (m)|Kilôgam (kg)|Giây (s)|Tên một nhà khoa học người Anh và quả táo.
Nước ở thể rắn gọi là gì?|Nước đá|Hơi nước|Sương mù|Mây|Em hay bỏ vào cốc nước cho mát.
Động vật nào là động vật có vú?|Cá heo|Cá chép|Ếch|Chim sẻ|Sống dưới nước nhưng nuôi con bằng sữa.
Bộ phận nào của cây hút nước từ đất?|Rễ|Lá|Hoa|Quả|Bộ phận nằm dưới mặt đất.
Kí hiệu hoá học của nước là gì?|H₂O|CO₂|O₂|NaCl|Gồm hydrogen và oxygen.
Vật nào dẫn điện tốt?|Dây đồng|Thước nhựa|Que gỗ khô|Tấm kính|Lõi dây điện làm bằng kim loại này.`,
'Lịch sử và Địa lí':`
Thủ đô của Việt Nam là thành phố nào?|Hà Nội|Huế|Đà Nẵng|Cần Thơ|Thành phố có Hồ Gươm.
Ngô Quyền chiến thắng quân Nam Hán năm nào?|938|1010|1288|1789|Trận Bạch Đằng ở thế kỉ X.
Ai là người dời đô về Thăng Long năm 1010?|Lý Công Uẩn|Lê Lợi|Quang Trung|Trần Hưng Đạo|Vị vua đầu tiên của nhà Lý.
Quốc khánh nước ta là ngày nào?|2/9|30/4|1/5|19/8|Ngày Bác Hồ đọc Tuyên ngôn Độc lập.
Đỉnh núi cao nhất Việt Nam là đỉnh nào?|Fansipan|Bà Đen|Ba Vì|Langbiang|Được gọi là “Nóc nhà Đông Dương”.
Đại dương nào lớn nhất thế giới?|Thái Bình Dương|Đại Tây Dương|Ấn Độ Dương|Bắc Băng Dương|Tên có nghĩa là “yên bình”.
Hai Bà Trưng khởi nghĩa vào năm nào?|Năm 40|Năm 248|Năm 542|Năm 938|Ngay thế kỉ đầu tiên sau Công nguyên.
Vịnh Hạ Long nằm ở tỉnh nào?|Quảng Ninh|Khánh Hoà|Cà Mau|Nghệ An|Tỉnh ven biển phía đông bắc nước ta.
Chiến thắng Điện Biên Phủ diễn ra năm nào?|1954|1945|1975|1968|“Chín năm làm một Điện Biên”.
Trái Đất tự quay một vòng quanh trục hết bao lâu?|24 giờ|12 giờ|365 ngày|30 ngày|Bằng một ngày đêm.`,
'Kĩ năng sống':`
Khi đi xe máy, em phải làm gì?|Đội mũ bảo hiểm|Đứng trên yên xe|Buông tay|Che ô|Bảo vệ phần đầu của em.
Số điện thoại gọi cứu hoả là số nào?|114|113|115|111|Nằm giữa 113 và 115.
Số điện thoại gọi cấp cứu y tế là số nào?|115|113|114|116|Ngay sau số gọi cứu hoả.
Tổng đài quốc gia bảo vệ trẻ em là số nào?|111|113|114|115|Ba chữ số giống nhau.
Khi gặp đèn đỏ, người đi đường phải làm gì?|Dừng lại|Đi nhanh hơn|Bấm còi|Quay đầu chạy|Đỏ là tín hiệu cấm đi.
Khi bạn bị ngã, em nên làm gì?|Hỏi thăm và giúp bạn|Cười bạn|Bỏ đi|Quay phim đăng mạng|Là bạn tốt thì phải …
Rửa tay đúng cách cần dùng gì?|Nước sạch và xà phòng|Chỉ khăn khô|Nước đá|Cát|Có bọt và mùi thơm.
Vỏ chuối nên bỏ vào thùng rác nào?|Rác hữu cơ|Rác tái chế|Rác điện tử|Rác nguy hại|Loại rác dễ phân huỷ, ủ được thành phân.
Khi có cháy, em nên làm gì trước?|Báo người lớn và thoát ra ngoài|Trốn trong tủ|Quay lại lấy đồ chơi|Đứng xem|An toàn của em là trên hết.
Khi người lạ rủ đi chơi, em nên làm gì?|Từ chối và báo người thân|Đi ngay|Đi nếu được cho kẹo|Giữ bí mật|Không bao giờ đi theo người lạ.`
};
function parseQ(line){ // chấp nhận dấu | hoặc Tab (dán từ Excel)
  const p=line.split(line.includes('\t')&&!line.includes('|')?'\t':'|').map(s=>s.trim());
  if(!p[0]||!p[1]) return null;
  if(p.length===2||(!p[2]&&!p[3])){const y=p[1].toLowerCase();
    if(['đúng','đ','sai','s'].includes(y)){const d=y[0]==='đ';return {q:p[0],a:d?'Đúng':'Sai',w:[d?'Sai':'Đúng'],h:p[5]||''}}
    return null}
  const w=p.slice(2,5).filter(x=>x&&x!==p[1]);
  return w.length?{q:p[0],a:p[1],w,h:p[5]||''}:null;
}
const SAMPLES=Object.fromEntries(Object.entries(SAMPLE_RAW).map(([k,v])=>[k,v.trim().split('\n').map(parseQ)]));

// Bộ phân loại: tên nhóm: các thẻ
const SORT_SETS=[
 {ten:'Động vật · Thực vật · Đồ dùng',nhom:[['Động vật',['Con mèo','Con voi','Cá vàng','Chim sẻ']],['Thực vật',['Cây lúa','Hoa sen','Cây xoài','Rau muống']],['Đồ dùng',['Cái bàn','Bút chì','Cặp sách','Cái kéo']]]},
 {ten:'Phân loại rác',nhom:[['Rác hữu cơ',['Vỏ chuối','Lá cây khô','Cơm thừa','Bã trà']],['Rác tái chế',['Vỏ lon','Chai nhựa','Giấy báo cũ','Hộp bìa']],['Rác nguy hại',['Pin cũ','Bóng đèn hỏng','Vỏ thuốc trừ sâu','Nhiệt kế vỡ']]]},
 {ten:'Danh từ · Động từ · Tính từ',nhom:[['Danh từ',['ngôi nhà','học sinh','dòng sông','quyển vở']],['Động từ',['chạy','viết','hát','suy nghĩ']],['Tính từ',['đẹp','xanh','chăm chỉ','cao vút']]]},
 {ten:'Thiết bị vào · Thiết bị ra',nhom:[['Thiết bị vào',['Bàn phím','Chuột','Micro','Máy quét']],['Thiết bị ra',['Màn hình','Loa','Máy in','Tai nghe']]]},
 {ten:'Số nguyên tố · Hợp số',nhom:[['Số nguyên tố',['2','7','13','23','31']],['Hợp số',['9','15','21','27','39']]]}
];
// Bộ sắp xếp: thứ tự đúng từ trên xuống
const ORDER_SETS=[
 {ten:'Từ bé đến lớn',the:['−5','−1','0','3','12','40']},
 {ten:'Sáu bước rửa tay cơ bản',the:['Làm ướt tay','Lấy xà phòng','Xoa lòng bàn tay','Chà mu và kẽ ngón tay','Xả sạch dưới vòi nước','Lau khô tay']},
 {ten:'Dòng thời gian lịch sử Việt Nam',the:['Khởi nghĩa Hai Bà Trưng (40)','Chiến thắng Bạch Đằng (938)','Dời đô về Thăng Long (1010)','Chiến thắng Ngọc Hồi – Đống Đa (1789)','Tuyên ngôn Độc lập (1945)','Thống nhất đất nước (1975)']},
 {ten:'Vòng đời của bướm',the:['Trứng','Sâu bướm','Nhộng','Bướm trưởng thành']},
 {ten:'Các hành tinh tính từ Mặt Trời',the:['Sao Thuỷ','Sao Kim','Trái Đất','Sao Hoả','Sao Mộc','Sao Thổ']},
 {ten:'Đơn vị đo độ dài từ bé đến lớn',the:['mm','cm','dm','m','km']}
];
const PICS=[['bang','Chim cánh cụt và gấu trắng trên băng'],['cun','Chú cún nhảy qua rào'],['hanhtrinh','Lâu đài và cầu vồng'],['phihanh','Phi hành gia bay trong vũ trụ'],['ech','Chú ếch nhảy trên hồ sen'],['maybay','Phi công lái máy bay đỏ'],['bongbay','Chùm bóng bay nhiều màu'],['keoco','Các bạn nhỏ thi kéo co'],['ong','Chú ong và hũ mật'],['dinhcao','Người leo núi cắm cờ trên đỉnh'],['cauca','Cậu bé ngồi câu cá'],['tenlua','Tên lửa bay trên sân trường'],['pizza','Bánh pizza trong bếp'],['nonquay','Nón lá và Vịnh Hạ Long']];
const CHALLENGES=['Hát một câu bài hát em thích','Kể một điều tốt em làm hôm nay','Bắt chước tiếng kêu của một con vật','Khen một bạn trong lớp','Nói 3 từ tiếng Anh về đồ dùng học tập','Tạo dáng siêu nhân trong 5 giây','Đọc một câu ca dao hoặc tục ngữ','Đếm ngược từ 10 về 0 bằng tiếng Anh','Mời một bạn trả lời giúp','Nhắc lại một ý chính của bài học','Đặt một câu hỏi cho cả lớp','Cùng cả lớp vỗ tay theo nhịp','Kể tên 3 món ăn Việt Nam','Nói lời cảm ơn tới một người','Đứng một chân trong 10 giây','Được thưởng một tràng pháo tay!'];
const KEYWORDS=['CHAMNGOAN','DOANKET','SANGTAO','TRITHUC','HOCTAP','VIETNAM','TINHOC','BANBE','THAYCO','HOCTOT','YEUTHUONG','TUTIN','VUIVE','CHAMCHI','TOANHOC','THANTHIEN'];
const KW_NAME={CHAMNGOAN:'CHĂM NGOAN',DOANKET:'ĐOÀN KẾT',SANGTAO:'SÁNG TẠO',TRITHUC:'TRI THỨC',HOCTAP:'HỌC TẬP',VIETNAM:'VIỆT NAM',TINHOC:'TIN HỌC',BANBE:'BẠN BÈ',THAYCO:'THẦY CÔ',HOCTOT:'HỌC TỐT',YEUTHUONG:'YÊU THƯƠNG',TUTIN:'TỰ TIN',VUIVE:'VUI VẺ',CHAMCHI:'CHĂM CHỈ',TOANHOC:'TOÁN HỌC',THANTHIEN:'THÂN THIỆN'};
