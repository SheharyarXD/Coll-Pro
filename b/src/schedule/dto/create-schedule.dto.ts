export class CreateScheduleDto {
userIds: number[];   // Array of user IDs (required)
shiftType: string;
date: string;            
startTime: string;       
endTime: string;     
status?: string;
departmentId?: number | null;
createdBy?: number;  // ID of user who created the schedule
createdAt?: Date;    // Creation timestamp (optional, can be auto-generated)
}

