import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration to drop field_agents table and related field-visit tables.
 * Field agents are now represented as Users with role level = 4.
 * This migration is safe to run on both new and existing databases.
 */
export class DropFieldAgentsAndConvertToRoles1738250000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if field_agents table exists
    const fieldAgentsExists = await queryRunner.hasTable('field_agents');
    
    if (fieldAgentsExists) {
      console.log('Dropping field_agents table and related field-visit tables...');
      
      // Drop field_visit_reports first (has FK to field_agents)
      const reportsExists = await queryRunner.hasTable('field_visit_reports');
      if (reportsExists) {
        await queryRunner.query('DROP TABLE IF EXISTS field_visit_reports');
      }
      
      // Drop field_visit_tasks (has FK to field_agents)
      const tasksExists = await queryRunner.hasTable('field_visit_tasks');
      if (tasksExists) {
        await queryRunner.query('DROP TABLE IF EXISTS field_visit_tasks');
      }
      
      // Finally drop field_agents
      await queryRunner.query('DROP TABLE IF EXISTS field_agents');
      
      console.log('Successfully dropped field_agents and related tables.');
    } else {
      console.log('field_agents table does not exist, skipping drop.');
    }
    
    // Ensure a field-agent role exists with level = 4
    const roleExists = await queryRunner.query(
      `SELECT id FROM roles WHERE level = 4 LIMIT 1`
    );
    
    let fieldAgentRoleId: number;
    
    if (!roleExists || roleExists.length === 0) {
      console.log('Creating default Field Agent role with level 4...');
      const result = await queryRunner.query(
        `INSERT INTO roles (name, slug, level, description, is_active, is_default, created_at, updated_at)
         VALUES ('Field Agent', 'field-agent', 4, 'Field agent for on-site visits and collections', 1, 0, NOW(), NOW())`
      );
      fieldAgentRoleId = result.insertId;
      console.log('Field Agent role created successfully with ID:', fieldAgentRoleId);
    } else {
      fieldAgentRoleId = roleExists[0].id;
      console.log('Field Agent role (level 4) already exists with ID:', fieldAgentRoleId);
    }
    
    // Assign hard-collection permissions to field-agent role
    console.log('Assigning hard-collection permissions to Field Agent role...');
    
    // Get permission IDs for hard-collection
    const permissions = await queryRunner.query(
      `SELECT id, slug FROM permissions WHERE slug IN ('view_hard_collection', 'edit_hard_collection', 'manage_hard_collection')`
    );
    
    if (permissions && permissions.length > 0) {
      for (const permission of permissions) {
        // Check if permission is already assigned
        const existingAssignment = await queryRunner.query(
          `SELECT * FROM role_permissions WHERE role_id = ${fieldAgentRoleId} AND permission_id = ${permission.id}`
        );
        
        if (!existingAssignment || existingAssignment.length === 0) {
          await queryRunner.query(
            `INSERT INTO role_permissions (role_id, permission_id) VALUES (${fieldAgentRoleId}, ${permission.id})`
          );
          console.log(`Assigned permission '${permission.slug}' to Field Agent role`);
        } else {
          console.log(`Permission '${permission.slug}' already assigned to Field Agent role`);
        }
      }
      console.log('Hard-collection permissions assignment completed.');
    } else {
      console.log('WARNING: Hard-collection permissions not found in database. Please ensure permissions are seeded first.');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: Remove hard-collection permissions from field-agent role
    console.log('Rolling back: Removing hard-collection permissions from Field Agent role...');
    
    const fieldAgentRole = await queryRunner.query(
      `SELECT id FROM roles WHERE slug = 'field-agent' LIMIT 1`
    );
    
    if (fieldAgentRole && fieldAgentRole.length > 0) {
      const fieldAgentRoleId = fieldAgentRole[0].id;
      
      const permissions = await queryRunner.query(
        `SELECT id FROM permissions WHERE slug IN ('view_hard_collection', 'edit_hard_collection', 'manage_hard_collection')`
      );
      
      if (permissions && permissions.length > 0) {
        for (const permission of permissions) {
          await queryRunner.query(
            `DELETE FROM role_permissions WHERE role_id = ${fieldAgentRoleId} AND permission_id = ${permission.id}`
          );
        }
        console.log('Hard-collection permissions removed from Field Agent role.');
      }
    }
    
    // Note: Cannot automatically recreate field_agents tables
    console.log('Note: Cannot automatically recreate field_agents tables. Restore from backup if needed.');
  }
}
