import { Controller, Post, Body, Get, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { CredentialsService } from './credentials.service';
import { CreateCredentialsDto } from './dto/create-credential.dto';
import { UseApiDto } from './dto/use-api.dto';

@Controller('credentials')
export class CredentialsController {
  constructor(private readonly credentialsService: CredentialsService) {}

  @Post()
  async create(@Body() body: CreateCredentialsDto) {
    return this.credentialsService.createCredential(body);
  }

  @Get()
  async findAll() {
    return this.credentialsService.getAllCredentials();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.credentialsService.getCredentialById(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.credentialsService.deleteCredential(id);
  }

  // POST /credentials/:id/call - call remote API with stored credential id
  @Post(':id/call')
  async callApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UseApiDto,
  ) {
    // body.type and body.data expected
    return this.credentialsService.callVirtualOperator(id, body.type, body.data || []);
  }
}
