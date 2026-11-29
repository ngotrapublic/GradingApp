"""Final exam rubric for the grading app (lecturer, 29/10/2026): students still write their results on the exam paper; the
examiner marks on the app (tab "Exam"), by the mark scheme of HN/ElecCircuitLabExam_v1.docx: group work 35 (each item
marked once for the exam group), individual 15 (contribution 1-5, 0 = did nothing = fails the exam; personal skills 0-10),
minus up to 10 for breaking the rules. Exam groups (random, up to 3, within the class) are drawn by the app on the exam day.
Writes keys.json "exam" (run again after gen_keys.py)."""
import json

KEYS = '/Users/mac/Tra/SE9_ElecCircuitLab/HCM/GradingApp/courses/SE009/keys.json'
EXAM = {
    'title': 'Final exam', 'total': 50, 'groupSize': 3,
    'theoryReference': {
        'criterion': 'a7',
        'values': [
            ['V₁', 5.000, 'V'], ['V₂', 4.341, 'V'],
            ['I₁', 1.497, 'mA'], ['I₂', 0.868, 'mA'], ['I₃', 0.629, 'mA'],
        ],
    },
    'gradingNotes': {'a2': ['Figure 1 targets: R₁ = 5 kΩ, R₂ = 440 Ω, R₃ = 6.9 kΩ. Example: 4.7 kΩ + 330 Ω = 5.03 kΩ; 220 Ω + '
            '220 Ω = 440 Ω; 6.8 kΩ + 100 Ω = 6.9 kΩ. Other reasonable combinations are valid.',
            'Mục tiêu Figure 1: R₁ = 5 kΩ, R₂ = 440 Ω, R₃ = 6,9 kΩ. Ví dụ: 4,7 kΩ + 330 Ω = 5,03 kΩ; 220 Ω + 220 '
            'Ω = 440 Ω; 6,8 kΩ + 100 Ω = 6,9 kΩ. Chấp nhận cách ghép hợp lý khác.'],
     'a6': ['Use the measured V₁ and the assembled resistance values. Check I₁ ≈ I₂ + I₃, and that V₂ is the '
            'same across R₁ and R₃. The ideal readings are listed under Task 3.',
            'Dùng V₁ đo được và điện trở sau khi ghép. Kiểm tra I₁ ≈ I₂ + I₃ và V₂ là điện áp chung trên R₁ và '
            'R₃. Số lý tưởng nằm dưới Task 3.'],
     'b1': ['Accepted nominal cutoffs (±20%): high-pass 80–120 Hz, low-pass 4–6 kHz, using f꜀ = 1/(2πRC) for '
            'each stage. Example: R₂ = 15 kΩ and C₂ = 100 nF → 106.1 Hz; R₁ = 1.5 kΩ and C₁ = 22 nF → 4.823 kHz. '
            'Other R/C values within these ranges are valid.',
            'Khoảng tần số cắt danh định (±20%): high-pass 80–120 Hz, low-pass 4–6 kHz, tính từng tầng bằng f꜀ = '
            '1/(2πRC). Ví dụ: R₂ = 15 kΩ và C₂ = 100 nF → 106,1 Hz; R₁ = 1,5 kΩ và C₁ = 22 nF → 4,823 kHz. Chấp '
            'nhận các cặp R/C khác đạt khoảng này.'],
     'b2': ['Figure 2 from input to output: series R₁, C₁ to ground at the middle node, then series C₂ and R₂ '
            'from output to ground. Measure Vout across R₂.',
            'Theo Figure 2 từ ngõ vào: R₁ nối tiếp, C₁ xuống mass ở nút giữa, sau đó C₂ nối tiếp và R₂ từ ngõ ra '
            'xuống mass. Đo Vout hai đầu R₂.'],
     'b3': ['Input: sine wave, 3.00 Vpp (±1.50 V about 0 V), DC offset 0 V. Verify the input at 10, 100, 1,000, '
            '2,000 and 5,000 Hz.',
            'Ngõ vào: sóng sin 3,00 Vpp (±1,50 V quanh 0 V), DC offset 0 V. Kiểm tra ngõ vào ở 10, 100, 1.000, '
            '2.000 và 5.000 Hz.'],
     'b4': ['Expected generator load setting: High-Z.', 'Mục Load trên máy phát phải là High-Z.'],
     'b5': ['Use a 1× cable from the generator to the circuit input.',
            'Dùng dây 1× từ máy phát đến ngõ vào mạch.'],
     'b6': ['The scope shows a clear sine wave at the same frequency as the generator and a Vpp reading at Vout. '
            'See the example output values under Table 1.',
            'Oscilloscope hiển thị sóng sin rõ, tần số bằng tần số máy phát và số đo Vpp tại Vout. Xem giá trị '
            'mẫu ở mục Table 1.'],
     'b7': ['Match the scope channel setting to the probe: 1× → 1×, 10× → 10×.',
            'Cài hệ số của kênh oscilloscope trùng với probe: 1× → 1×, 10× → 10×.'],
     'b8': ['Example Vout with the R/C values above and 3.00 Vpp input, calculated for the connected circuit in '
            'Figure 2:\n'
            '10 Hz → 0.281 Vpp · 100 Hz → 1.961 Vpp · 1 kHz → 2.663 Vpp · 2 kHz → 2.545 Vpp · 5 kHz → 1.982 '
            'Vpp.\n'
            'For other valid R/C choices, judge the readings against the components used and the measured input. '
            'The ±20% in the exam applies to cutoff frequencies.',
            'Vout mẫu với bộ R/C trên và ngõ vào 3,00 Vpp, tính theo hai tầng nối trực tiếp như Figure 2:\n'
            '10 Hz → 0,281 Vpp · 100 Hz → 1,961 Vpp · 1 kHz → 2,663 Vpp · 2 kHz → 2,545 Vpp · 5 kHz → 1,982 '
            'Vpp.\n'
            'Với bộ R/C hợp lệ khác, đối chiếu theo linh kiện nhóm dùng và Vpp ngõ vào đo được. Dung sai ±20% '
            'trong đề áp dụng cho tần số cắt.']},
    'group': [   # [id, English, Vietnamese, max]
        ['A', 'Section A – DC circuit', 'Phần A – Mạch DC', None],
        ['a1', 'DC power supply set at 5 V and running', 'Nguồn DC đặt 5 V và chạy đúng', 1],
        ['a2', 'Resistor values properly chosen', 'Chọn giá trị điện trở hợp lý', 3],
        ['a3', 'Actual resistor values remeasured and noted', 'Đo lại và ghi giá trị điện trở thật', 2],
        ['a4', 'Actual schematic drawn correctly (ideal or measured values)', 'Vẽ đúng sơ đồ với điện trở thật', 3],
        ['a5', 'Breadboard matches their schematic', 'Mạch trên breadboard khớp sơ đồ của SV', 3],
        ['a6', 'I1, I2, I3, V1, V2 measured correctly', 'Đo đúng I1, I2, I3, V1, V2', 4],
        ['a7', 'Theory (KCL, KVL, Ohm) for I1, I2, I3, V2', 'Tính lý thuyết (KCL, KVL, Ohm) I1, I2, I3, V2', 4],
        ['a8', 'Calculations close to the measurement (only if correct)', 'Kết quả tính gần số đo (chỉ khi tính đúng)', 1],
        ['B', 'Section B – AC circuit', 'Phần B – Mạch AC', None],
        ['b1', 'R and C calculated and chosen (100 Hz, 5 kHz)', 'Tính và chọn R, C (100 Hz, 5 kHz)', 3],
        ['b2', 'Filter built correctly on the breadboard', 'Lắp đúng mạch lọc trên breadboard', 3],
        ['b3', 'Generator: correct signal (frequency, offset, Vpp)', 'Máy phát: đúng tín hiệu (tần số, offset, Vpp)', 2],
        ['b4', 'Generator output changed from 50 Ω to High-Z', 'Đổi ngõ ra máy phát từ 50 Ω sang High-Z', 1],
        ['b5', 'Generator with the 1X cable', 'Dùng cáp 1X cho máy phát', 1],
        ['b6', 'Oscilloscope: clear signal with frequency and Vpp', 'Osci: tín hiệu rõ, có tần số và Vpp', 1],
        ['b7', 'Oscilloscope setting matches the cable (1X / 10X)', 'Osci đặt đúng 1X / 10X theo cáp', 1],
        ['b8', 'Output Vpp measured and recorded in Table 1', 'Đo và ghi đúng Vpp ngõ ra vào Bảng 1', 2]],
    'individual': [
        ['contrib', 'Individual contribution (0 = did nothing: fails the exam)', 'Đóng góp cá nhân (0 = không làm gì: rớt môn thi)', 5],
        ['skills', 'Personal skills (measure R, C, V, I; capture a signal; fix a fault; explain)', 'Kỹ năng cá nhân (đo R, C, V, I; bắt tín hiệu; sửa lỗi; giải thích)', 10]],
    'penalty': ['penalty', 'Rules broken (minus, at most 10)', 'Vi phạm quy định (trừ, tối đa 10)', 10],
}


def run():
    K = json.load(open(KEYS, encoding='utf-8'))
    K['exam'] = EXAM
    json.dump(K, open(KEYS, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    g = sum(x[3] for x in EXAM['group'] if x[3]); i = sum(x[3] for x in EXAM['individual'])
    print(f'exam rubric: group {g} + individual {i} = {g + i}')


if __name__ == '__main__':
    run()
