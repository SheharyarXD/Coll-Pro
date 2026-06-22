export class UpdateScheduleDto {
shiftType?: 'Morning' | 'Afternoon' | 'Evening';
date?: string;
startTime?: string;
endTime?: string;
status?: 'Scheduled' | 'Confirmed' | 'Cancelled';
}
